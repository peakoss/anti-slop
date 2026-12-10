import type { CheckResult, Context, Octokit, PrCountPeriod, Settings } from "../types";
import * as core from "@actions/core";
import { recordCheck } from "../report.ts";

export async function runMergeChecks(
	settings: Settings,
	context: Context,
	client: Octokit,
): Promise<CheckResult[]> {
	const results: CheckResult[] = [];

	const user = context.userLogin;
	const repoFull = `${context.owner}/${context.repo}`;

	const needsRepoMerged = settings.minRepoMergedPrs > 1 || settings.minRepoMergeRatio > 0;
	const needsRepoClosed = settings.minRepoMergeRatio > 0;
	const needsGlobalRatio = settings.minGlobalMergeRatio > 0;

	if (settings.minRepoMergedPrs === 1) {
		// CONTRIBUTOR means the user has had at least one PR merged.
		const passed = context.authorAssociation === "CONTRIBUTOR";
		recordCheck(results, {
			name: "min-merged-prs",
			passed,
			message: passed
				? `User has author association "${context.authorAssociation}", meets minimum of ${String(settings.minRepoMergedPrs)} merged PR(s)`
				: `User has author association "${context.authorAssociation}", below minimum of ${String(settings.minRepoMergedPrs)} merged PR(s)`,
		});
	}

	const queries: Map<string, Promise<number>> = new Map();
	const count = (needed: boolean, query: string): Promise<number> => {
		if (!needed) return Promise.resolve(0);
		let pending = queries.get(query);
		if (!pending) {
			pending = searchPrCount(client, query);
			queries.set(query, pending);
		}
		return pending;
	};

	const repoScope = `author:${user} repo:${repoFull}`;
	const globalScope = `author:${user}`;
	const ratioScope = settings.globalMergeRatioExcludeOwn
		? `${globalScope} -user:${user}`
		: globalScope;

	let counts: number[];
	try {
		counts = await Promise.all([
			count(needsRepoMerged, `is:pr is:merged ${repoScope}`),
			count(needsRepoClosed, `is:pr is:unmerged is:closed ${repoScope}`),
			count(needsGlobalRatio, `is:pr is:merged ${ratioScope}`),
			count(needsGlobalRatio, `is:pr is:unmerged is:closed ${ratioScope}`),
			count(
				settings.maxOpenPrs > 0,
				`is:pr is:open ${repoScope}${since("created", settings.maxOpenPrsPeriod)}`,
			),
			count(
				settings.maxClosedPrs > 0,
				`is:pr is:unmerged is:closed ${repoScope}${since("closed", settings.maxClosedPrsPeriod)}`,
			),
			count(
				settings.maxTotalPrs > 0,
				`is:pr ${repoScope}${since("created", settings.maxTotalPrsPeriod)}`,
			),
			count(
				settings.maxOpenPrsGlobal > 0,
				`is:pr is:open ${globalScope}${since("created", settings.maxOpenPrsGlobalPeriod)}`,
			),
			count(
				settings.maxClosedPrsGlobal > 0,
				`is:pr is:unmerged is:closed ${globalScope}${since("closed", settings.maxClosedPrsGlobalPeriod)}`,
			),
			count(
				settings.maxTotalPrsGlobal > 0,
				`is:pr ${globalScope}${since("created", settings.maxTotalPrsGlobalPeriod)}`,
			),
		]);
	} catch (error) {
		// The search API answers 422 for an author it cannot search, such as one with a private profile.
		if (!(error instanceof Error && "status" in error && error.status === 422)) throw error;
		core.info(`[SKIP] merge-checks — The search API cannot search the PRs of ${user}`);
		return results;
	}
	const [
		repoMerged = 0,
		repoClosed = 0,
		globalMerged = 0,
		globalClosed = 0,
		repoOpenPrs = 0,
		repoClosedPrs = 0,
		repoTotalPrs = 0,
		globalOpenPrs = 0,
		globalClosedPrs = 0,
		globalTotalPrs = 0,
	] = counts;

	if (settings.minRepoMergedPrs > 1) {
		const passed = repoMerged >= settings.minRepoMergedPrs;
		recordCheck(results, {
			name: "min-merged-prs",
			passed,
			message: passed
				? `User has ${String(repoMerged)} merged PR(s), meets minimum of ${String(settings.minRepoMergedPrs)}`
				: `User has ${String(repoMerged)} merged PR(s), below minimum of ${String(settings.minRepoMergedPrs)}`,
		});
	}

	if (settings.minRepoMergeRatio > 0) {
		const total = repoMerged + repoClosed;
		const minRatio = settings.minRepoMergeRatio / 100;

		if (total === 0) {
			core.info(
				"[SKIP] repo-merge-ratio — No merged or closed PRs in this repository so this check is not applicable",
			);
		} else {
			const ratio = repoMerged / total;
			const mergedPercent = Math.round(ratio * 100);
			const passed = ratio >= minRatio;
			recordCheck(results, {
				name: "repo-merge-ratio",
				passed,
				message: passed
					? `Repo merge ratio is ${String(mergedPercent)}% (${String(repoMerged)}/${String(total)}), meets minimum of ${String(settings.minRepoMergeRatio)}%`
					: `Repo merge ratio is ${String(mergedPercent)}% (${String(repoMerged)}/${String(total)}), below minimum of ${String(settings.minRepoMergeRatio)}%`,
			});
		}
	}

	if (settings.minGlobalMergeRatio > 0) {
		const total = globalMerged + globalClosed;
		const minRatio = settings.minGlobalMergeRatio / 100;
		const scope = settings.globalMergeRatioExcludeOwn ? " (excluding own repos)" : "";

		if (total === 0) {
			core.info(
				`[SKIP] global-merge-ratio — No merged or closed PRs across GitHub${scope} so this check is not applicable`,
			);
		} else {
			const ratio = globalMerged / total;
			const mergedPercent = Math.round(ratio * 100);
			const passed = ratio >= minRatio;
			recordCheck(results, {
				name: "global-merge-ratio",
				passed,
				message: passed
					? `Global merge ratio${scope} is ${String(mergedPercent)}% (${String(globalMerged)}/${String(total)}), meets minimum of ${String(settings.minGlobalMergeRatio)}%`
					: `Global merge ratio${scope} is ${String(mergedPercent)}% (${String(globalMerged)}/${String(total)}), below minimum of ${String(settings.minGlobalMergeRatio)}%`,
			});
		}
	}

	const limits: {
		name: string;
		kind: string;
		where: string;
		value: number;
		max: number;
		period: PrCountPeriod;
	}[] = [
		{
			name: "max-open-prs",
			kind: "open",
			where: "in this repository",
			value: repoOpenPrs,
			max: settings.maxOpenPrs,
			period: settings.maxOpenPrsPeriod,
		},
		{
			name: "max-closed-prs",
			kind: "closed unmerged",
			where: "in this repository",
			value: repoClosedPrs,
			max: settings.maxClosedPrs,
			period: settings.maxClosedPrsPeriod,
		},
		{
			name: "max-total-prs",
			kind: "",
			where: "in this repository",
			value: repoTotalPrs,
			max: settings.maxTotalPrs,
			period: settings.maxTotalPrsPeriod,
		},
		{
			name: "max-open-prs-global",
			kind: "open",
			where: "across all repositories",
			value: globalOpenPrs,
			max: settings.maxOpenPrsGlobal,
			period: settings.maxOpenPrsGlobalPeriod,
		},
		{
			name: "max-closed-prs-global",
			kind: "closed unmerged",
			where: "across all repositories",
			value: globalClosedPrs,
			max: settings.maxClosedPrsGlobal,
			period: settings.maxClosedPrsGlobalPeriod,
		},
		{
			name: "max-total-prs-global",
			kind: "",
			where: "across all repositories",
			value: globalTotalPrs,
			max: settings.maxTotalPrsGlobal,
			period: settings.maxTotalPrsGlobalPeriod,
		},
	];

	for (const limit of limits) {
		if (limit.max === 0) continue;
		const window = limit.period ? ` in the last ${limit.period}` : "";
		const prs = `${String(limit.value)} ${limit.kind ? `${limit.kind} ` : ""}PR(s) ${limit.where}${window}`;
		const passed = limit.value <= limit.max;
		recordCheck(results, {
			name: limit.name,
			passed,
			message: passed
				? `User has ${prs}, within maximum of ${String(limit.max)}`
				: `User has ${prs}, exceeds maximum of ${String(limit.max)}`,
		});
	}

	return results;
}

const PERIOD_DAYS: Record<Exclude<PrCountPeriod, "">, number> = {
	day: 1,
	week: 7,
	month: 30,
	year: 365,
};

function since(field: "created" | "closed", period: PrCountPeriod): string {
	if (!period) return "";
	const start = new Date(Date.now() - PERIOD_DAYS[period] * 24 * 60 * 60 * 1000);
	return ` ${field}:>=${start.toISOString().replace(/\.\d{3}Z$/, "Z")}`;
}

async function searchPrCount(client: Octokit, query: string): Promise<number> {
	const { data } = await client.rest.search.issuesAndPullRequests({ q: query, per_page: 1 });
	core.debug(`searchPrCount — Query: ${query}, Total count: ${String(data.total_count)}`);
	return data.total_count;
}
