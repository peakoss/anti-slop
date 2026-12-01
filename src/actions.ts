import type { Context, Octokit, Settings } from "./types";
import * as core from "@actions/core";

async function removeLabels(client: Octokit, context: Context, labels: string[]): Promise<void> {
	for (const label of labels) {
		try {
			await client.rest.issues.removeLabel({
				owner: context.owner,
				repo: context.repo,
				issue_number: context.number,
				name: label,
			});
		} catch {
			core.info(
				`Could not remove label "${label}" from PR #${String(context.number)} as it was not found`,
			);
		}
	}
	if (labels.length > 0) core.info(`Removed label(s): ${labels.join(", ")} from the PR.`);
}

export async function addExemptLabel(
	settings: Settings,
	context: Context,
	client: Octokit,
): Promise<void> {
	const exemptLabel =
		settings.exemptPrLabel !== "" ? settings.exemptPrLabel : settings.exemptLabel;
	if (exemptLabel === "") return;
	try {
		await client.rest.issues.addLabels({
			owner: context.owner,
			repo: context.repo,
			issue_number: context.number,
			labels: [exemptLabel],
		});
		core.info(`Added label(s): ${exemptLabel} to the PR.`);
	} catch (error) {
		const msg = error instanceof Error ? error.message : "Unknown error";
		core.warning(`Failed to add the exempt label: ${msg}`);
	}
}

export async function handleSuccess(
	settings: Settings,
	context: Context,
	client: Octokit,
): Promise<void> {
	core.info("Executing success actions...");
	try {
		await removeLabels(client, context, settings.failureAddPrLabels);
		if (settings.successAddPrLabels.length > 0) {
			await client.rest.issues.addLabels({
				owner: context.owner,
				repo: context.repo,
				issue_number: context.number,
				labels: settings.successAddPrLabels,
			});
			core.info(`Added label(s): ${settings.successAddPrLabels.join(", ")} to the PR.`);
		}
	} catch (error) {
		const msg = error instanceof Error ? error.message : "Unknown error";
		core.warning(`Failed to execute success actions: ${msg}`);
	}
}

export async function handleFailure(
	settings: Settings,
	context: Context,
	client: Octokit,
): Promise<void> {
	core.info("Executing failure actions...");

	const owner = context.owner;
	const repo = context.repo;
	const number = context.number;

	try {
		await removeLabels(client, context, [
			...settings.successAddPrLabels,
			...settings.failureRemovePrLabels,
		]);

		if (settings.failureRemoveAllPrLabels) {
			await client.rest.issues.removeAllLabels({
				owner,
				repo,
				issue_number: number,
			});
			core.info(`Removed all labels from the PR.`);
		}

		if (settings.failureAddPrLabels.length > 0) {
			await client.rest.issues.addLabels({
				owner,
				repo,
				issue_number: number,
				labels: settings.failureAddPrLabels,
			});
			core.info(`Added label(s): ${settings.failureAddPrLabels.join(", ")} to the PR.`);
		}

		if (settings.failurePrMessage !== "") {
			await client.rest.issues.createComment({
				owner,
				repo,
				issue_number: number,
				body: settings.failurePrMessage,
			});
			core.info(`Posted failure comment on the PR.`);
		}

		if (settings.closePr) {
			await client.rest.pulls.update({
				owner,
				repo,
				pull_number: number,
				state: "closed",
			});
			core.info(`Closed the PR.`);
		}

		if (settings.lockPr) {
			await client.rest.issues.lock({
				owner,
				repo,
				issue_number: number,
				lock_reason: "spam",
			});
			core.info(`Locked the PR.`);
		}
	} catch (error) {
		const msg = error instanceof Error ? error.message : "Unknown error";
		core.warning(`Failed to execute failure actions: ${msg}`);
	}
}
