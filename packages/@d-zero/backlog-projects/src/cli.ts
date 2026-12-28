#!/usr/bin/env node
import type { Role } from './types.js';
import type { User } from 'backlog-js/dist/types/entity.js';

import { createRequire } from 'node:module';

import dotenv from 'dotenv';
import Enquirer from 'enquirer';
import minimist from 'minimist';

import { assign } from './assign.js';
import { createBacklogClient } from './create-backlog-client.js';
import { roles } from './define.js';
import { deleteAttachments } from './delete-attachments.js';
import { describeError } from './describe-error.js';
import { formatDeletionPlan } from './format-deletion-plan.js';
import { getBacklogProjectIdFromUrl } from './get-backlog-project-id-from-url.js';
import { isValidDate } from './is-valid-date.js';
import { planAttachmentDeletion } from './plan-attachment-deletion.js';

const require = createRequire(import.meta.url);
const pkg = require('../package.json') as { name: string; version: string };

dotenv.config();

const cli = minimist(process.argv.slice(2), {
	boolean: ['assign', 'delete', 'dry-run', 'version', 'verbose'],
	alias: {
		a: 'assign',
		d: 'delete',
		v: 'version',
		V: 'verbose',
	},
});

// Handle -v / --version option
if (cli.version === true) {
	process.stdout.write(`${pkg.name} v${pkg.version}\n`);
	process.exit(0);
}

try {
	if (cli.assign) {
		await runAssign();
	} else if (cli.delete) {
		await runDelete();
	}
} catch (error) {
	// Node.js の既定の表示に任せない。エラーのプロパティにある URL から API キーが出るため。
	// プロンプトを Ctrl+C で閉じると、Enquirer は空文字列を投げる。
	process.stderr.write(`${describeError(error) || '中断しました'}\n`);
	process.exitCode = 1;
}

/**
 * プロンプトで指定されたプロジェクトに、タスクを一括登録する。
 */
async function runAssign() {
	const backlog = createBacklogClient();
	const users = await backlog.getUsers();
	const dzUsers = users.filter((u) => u.mailAddress.endsWith('@d-zero.co.jp'));

	const { projectId } = await Enquirer.prompt<{ projectId: string }>({
		name: 'projectId',
		message: 'BacklogのプロジェクトURLを入力してください',
		type: 'input',
		required: true,
		result(value) {
			return getBacklogProjectIdFromUrl(value);
		},
	});

	const project = await backlog.getProject(projectId);

	const { category } = await Enquirer.prompt<{ category: string }>({
		name: 'category',
		message: 'カテゴリーを入力してください（ガントチャートなどで管理しやすくなります）',
		type: 'input',
		required: false,
	});

	const assignedUsers: Partial<Record<Role, User.User>> = {};

	for (const role of roles) {
		const { userName } = await Enquirer.prompt<{ userName: string }>({
			name: 'userName',
			message: `「${role}」を選択してください`,
			type: 'autocomplete',
			required: true,
			// @ts-ignore
			limit: 5,
			choices: dzUsers.map((u) => ({
				name: u.name,
				message: u.mailAddress,
				hint: u.name,
				value: u.name,
			})),
		});

		const user = dzUsers.find((u) => u.name === userName);

		if (!user) {
			throw new Error(`User ${userName} is not found`);
		}

		assignedUsers[role] = user;
	}

	await assign(backlog, {
		backlogProject: project,
		backlogCategory: category || undefined,
		assignedUsers: assignedUsers as Record<Role, User.User>,
		log(message) {
			process.stdout.write(message + '\n');
		},
	});
}

/**
 * プロンプトで指定された基準日をもとに、添付ファイルを保存してから削除する。
 */
async function runDelete() {
	const backlog = createBacklogClient();
	const verbose = !!cli.verbose;

	process.stdout.write(
		'この日以前（この日を含む）に最終更新された課題の添付ファイルが削除対象になります。\n' +
			'参加しているすべてのプロジェクト（アーカイブ済みを含む）を検索します。\n',
	);

	const { updatedUntil } = await Enquirer.prompt<{ updatedUntil: string }>({
		name: 'updatedUntil',
		message: '基準日（例: 2024-01-01）',
		type: 'input',
		required: true,
		validate: (value) =>
			isValidDate(value) || 'YYYY-MM-DD 形式の実在する日付を入力してください',
	});

	if (cli['dry-run']) {
		const plan = await planAttachmentDeletion(backlog, { updatedUntil, verbose });
		process.stdout.write(`${formatDeletionPlan(plan)}\n`);
		process.stdout.write('--dry-run のため、何も削除していません。\n');
		return;
	}

	const { outDir } = await Enquirer.prompt<{ outDir: string }>({
		name: 'outDir',
		message: '保存先ディレクトリ',
		type: 'input',
		required: true,
	});

	const result = await deleteAttachments(backlog, {
		updatedUntil,
		outDir,
		verbose,
		async confirm(plan) {
			process.stdout.write(`${formatDeletionPlan(plan)}\n`);
			const { ok } = await Enquirer.prompt<{ ok: boolean }>({
				name: 'ok',
				message: `${outDir} に保存してから、Backlog から削除します。元に戻せません。実行しますか？`,
				type: 'confirm',
				initial: false,
			});
			return ok;
		},
	});

	if (result.canceled) {
		process.stdout.write('中止しました。何も削除していません。\n');
		return;
	}

	if (result.deletedCount === 0 && result.failures.length === 0) {
		process.stderr.write('対象の添付ファイルはありません\n');
		return;
	}

	process.stdout.write(`${result.deletedCount} 件を削除しました。\n`);

	if (result.failures.length > 0) {
		process.stderr.write(`${result.failures.length} 件は失敗しました。\n`);
		for (const { issueKey, fileName, reason } of result.failures) {
			process.stderr.write(`  ${issueKey} ${fileName}: ${reason}\n`);
		}
		process.exitCode = 1;
	}
}
