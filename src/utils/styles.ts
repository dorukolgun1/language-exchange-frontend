import { COLORS, SPACING, TYPOGRAPHY } from "../constants/theme";

export const commonStyles = {
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    padding: SPACING.xl,
    paddingBottom: SPACING.lg,
  },
  headerRow: {
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
    alignItems: "flex-start" as const,
    marginBottom: SPACING.xxxl,
  },
  card: {
    backgroundColor: COLORS.bgSecondary,
    borderRadius: 24,
    padding: SPACING.xxl,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  empty: {
    flex: 1,
    justifyContent: "center" as const,
    alignItems: "center" as const,
    padding: SPACING.xl * 2,
  },
  list: {
    padding: SPACING.xl,
    paddingTop: SPACING.sm,
  },
  row: {
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
    alignItems: "center" as const,
  },
  center: {
    justifyContent: "center" as const,
    alignItems: "center" as const,
  },
  textPrimary: {
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
  },
  textSecondary: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.textPrimary,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    fontWeight: "500" as const,
  },
};
