export const Input = {
	// Repo Auth Token
	GithubToken: "github-token",

	// General Settings
	MaxFailures: "max-failures",

	// PR Branch Checks
	// Branches can contain "," so we use newline-separated (multiline) values to configure these.
	AllowedTargetBranches: "allowed-target-branches",
	BlockedTargetBranches: "blocked-target-branches",
	AllowedSourceBranches: "allowed-source-branches",
	BlockedSourceBranches: "blocked-source-branches",

	// PR Size Checks
	MaxChangedFiles: "max-changed-files",
	MaxChangedLines: "max-changed-lines",

	// PR Quality Checks
	MaxNegativeReactions: "max-negative-reactions",
	RequireMaintainerCanModify: "require-maintainer-can-modify",

	// PR Title Checks
	RequireConventionalTitle: "require-conventional-title",

	// PR Description Checks
	RequireDescription: "require-description",
	MaxDescriptionLength: "max-description-length",
	MaxEmojiCount: "max-emoji-count",
	MaxCodeReferences: "max-code-references",
	RequireLinkedIssue: "require-linked-issue",
	BlockedTerms: "blocked-terms",
	BlockedIssueNumbers: "blocked-issue-numbers",

	// PR Template Checks
	RequirePrTemplate: "require-pr-template",
	StrictPrTemplateSections: "strict-pr-template-sections",
	OptionalPrTemplateSections: "optional-pr-template-sections",
	MaxAdditionalPrTemplateSections: "max-additional-pr-template-sections",

	// Commit Message Checks
	MaxCommitMessageLength: "max-commit-message-length",
	RequireConventionalCommits: "require-conventional-commits",
	RequireCommitAuthorMatch: "require-commit-author-match",
	BlockedCommitAuthors: "blocked-commit-authors",

	// File Checks
	AllowedFileExtensions: "allowed-file-extensions",
	AllowedPaths: "allowed-paths",
	BlockedPaths: "blocked-paths",
	RequireFinalNewline: "require-final-newline",
	MaxAddedComments: "max-added-comments",

	// User Checks
	DetectSpamUsernames: "detect-spam-usernames",
	MinAccountAge: "min-account-age",
	MaxDailyForks: "max-daily-forks",
	MinProfileCompleteness: "min-profile-completeness",

	// Merge Checks
	MinRepoMergedPrs: "min-repo-merged-prs",
	MinRepoMergeRatio: "min-repo-merge-ratio",
	MinGlobalMergeRatio: "min-global-merge-ratio",
	GlobalMergeRatioExcludeOwn: "global-merge-ratio-exclude-own",

	// PR Count Checks
	MaxOpenPrs: "max-open-prs",
	MaxClosedPrs: "max-closed-prs",
	MaxTotalPrs: "max-total-prs",
	MaxOpenPrsGlobal: "max-open-prs-global",
	MaxClosedPrsGlobal: "max-closed-prs-global",
	MaxTotalPrsGlobal: "max-total-prs-global",
	MaxOpenPrsPeriod: "max-open-prs-period",
	MaxClosedPrsPeriod: "max-closed-prs-period",
	MaxTotalPrsPeriod: "max-total-prs-period",
	MaxOpenPrsGlobalPeriod: "max-open-prs-global-period",
	MaxClosedPrsGlobalPeriod: "max-closed-prs-global-period",
	MaxTotalPrsGlobalPeriod: "max-total-prs-global-period",

	// Filters
	// OnlyIssueTypes: "only-issue-types",
	// OnlyLabels: "only-labels",
	// OnlyPrLabels: "only-pr-labels",
	// OnlyIssueLabels: "only-issue-labels",
	// AnyOfLabels: "any-of-labels",
	// AnyOfPrLabels: "any-of-pr-labels",
	// AnyOfIssueLabels: "any-of-issue-labels",

	// Exemptions
	ExemptDraftPrs: "exempt-draft-prs",
	ExemptBots: "exempt-bots",
	ExemptUsers: "exempt-users",
	ExemptAuthorAssociation: "exempt-author-association", // Uses author association instead of repository permission roles (e.g. "admin", "write", "triage") because author association does not require an additional API call per user.
	// ExemptTeams: "exempt-teams",
	ExemptLabel: "exempt-label",
	ExemptPrLabel: "exempt-pr-label",
	// ExemptIssueLabel: "exempt-issue-label",
	ExemptAllMilestones: "exempt-all-milestones",
	ExemptAllPrMilestones: "exempt-all-pr-milestones",
	// ExemptAllIssueMilestones: "exempt-all-issue-milestones",
	ExemptMilestones: "exempt-milestones",
	ExemptPrMilestones: "exempt-pr-milestones",
	// ExemptIssueMilestones: "exempt-issue-milestones",

	// PR Success Actions
	SuccessAddPrLabels: "success-add-pr-labels",

	// PR Failure Actions
	FailureRemovePrLabels: "failure-remove-pr-labels",
	FailureRemoveAllPrLabels: "failure-remove-all-pr-labels",
	FailureAddPrLabels: "failure-add-pr-labels",
	FailurePrMessage: "failure-pr-message",
	ClosePr: "close-pr",
	LockPr: "lock-pr",

	// Issue Close Actions
	// CloseIssue: "close-issue",
	// CloseIssueReason: "close-issue-reason",
	// LockIssue: "lock-issue",

	// Issue Failure Actions
	// FailureIssueMessage: "failure-issue-message",
	// FailureRemoveIssueLabels: "failure-remove-issue-labels",
	// FailureRemoveAllIssueLabels: "failure-remove-all-issue-labels",
	// FailureAddIssueLabels: "failure-add-issue-labels",
} as const;
