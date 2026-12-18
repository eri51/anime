import { cx } from "@/lib/cx";
import styles from "./UserAvatar.module.scss";

type UserAvatarProps = {
  displayName: string;
  avatarUrl?: string | null;
  size?: "sm" | "lg" | "xl";
  alt?: string;
  className?: string;
};

export function UserAvatar({
  displayName,
  avatarUrl,
  size = "sm",
  alt,
  className,
}: UserAvatarProps) {
  const initial = displayName.trim().charAt(0).toUpperCase() || "?";

  return (
    <span
      className={cx(
        styles.avatar,
        size === "lg" && styles.large,
        size === "xl" && styles.xl,
        className,
      )}
      aria-hidden={alt ? undefined : true}
      aria-label={alt}
      role={alt ? "img" : undefined}
    >
      {avatarUrl ? (
        <img className={styles.image} src={avatarUrl} alt="" />
      ) : (
        <span aria-hidden="true">{initial}</span>
      )}
    </span>
  );
}
