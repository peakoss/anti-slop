// An empty period counts the PRs of all time.
export type PrCountPeriod = "" | "day" | "week" | "month" | "year";

export interface Settings {
	// Repo Auth Token
	githubToken: string;

	// General Settings
	maxFailures: number;

	// PR Branch Checks
	allowedTargetBranches: string[];
	blockedTargetBranches: string[];
	allowedSourceBranches: string[];
	blockedSourceBranches: string[];

	// PR Size Checks
	maxChangedFiles: number;
	maxChangedLines: number;

	// PR Quality Checks
	maxNegativeReactions: number;
	requireMaintainerCanModify: boolean;

	// PR Title Checks
	requireConventionalTitle: boolean;

	// PR Description Checks
	requireDescription: boolean;
	maxDescriptionLength: number;
	maxEmojiCount: number;
	maxCodeReferences: number;
	requireLinkedIssue: boolean;
	blockedTerms: string[];
	blockedIssueNumbers: string[];

	// PR Template Checks
	requirePrTemplate: boolean;
	strictPrTemplateSections: string[];
	optionalPrTemplateSections: string[];
	maxAdditionalPrTemplateSections: number;

	// Commit Message Checks
	maxCommitMessageLength: number;
	requireConventionalCommits: boolean;
	requireCommitAuthorMatch: boolean;
	blockedCommitAuthors: string[];

	// File Checks
	allowedFileExtensions: string[];
	allowedPaths: string[];
	blockedPaths: string[];
	requireFinalNewline: boolean;
	maxAddedComments: number;

	// User Checks
	detectSpamUsernames: boolean;
	minAccountAge: number;
	maxDailyForks: number;
	minProfileCompleteness: number;

	// Merge Checks
	minRepoMergedPrs: number;
	minRepoMergeRatio: number;
	minGlobalMergeRatio: number;
	globalMergeRatioExcludeOwn: boolean;

	// PR Count Checks
	maxOpenPrs: number;
	maxClosedPrs: number;
	maxTotalPrs: number;
	maxOpenPrsGlobal: number;
	maxClosedPrsGlobal: number;
	maxTotalPrsGlobal: number;
	maxOpenPrsPeriod: PrCountPeriod;
	maxClosedPrsPeriod: PrCountPeriod;
	maxTotalPrsPeriod: PrCountPeriod;
	maxOpenPrsGlobalPeriod: PrCountPeriod;
	maxClosedPrsGlobalPeriod: PrCountPeriod;
	maxTotalPrsGlobalPeriod: PrCountPeriod;

	// Filters
	// onlyIssueTypes: string[];
	// onlyLabels: string[];
	// onlyPrLabels: string[];
	// onlyIssueLabels: string[];
	// anyOfLabels: string[];
	// anyOfPrLabels: string[];
	// anyOfIssueLabels: string[];

	// Exemptions
	exemptDraftPrs: boolean;
	exemptBots: string[];
	exemptUsers: string[];
	exemptAuthorAssociation: string[];
	// exemptTeams: string[];
	exemptLabel: string;
	exemptPrLabel: string;
	// exemptIssueLabel: string;
	exemptAllMilestones: boolean;
	exemptAllPrMilestones: boolean;
	// exemptAllIssueMilestones: boolean;
	exemptMilestones: string[];
	exemptPrMilestones: string[];
	// exemptIssueMilestones: string[];

	// PR Success Actions
	successAddPrLabels: string[];

	// PR Failure Actions
	failureRemovePrLabels: string[];
	failureRemoveAllPrLabels: boolean;
	failureAddPrLabels: string[];
	failurePrMessage: string;
	closePr: boolean;
	lockPr: boolean;

	// Issue Close Actions
	// closeIssue: boolean;
	// closeIssueReason: string;
	// lockIssue: boolean;

	// Issue Failure Actions
	// failureIssueMessage: string;
	// failureRemoveIssueLabels: string[];
	// failureRemoveAllIssueLabels: boolean;
	// failureAddIssueLabels: string[];
}
