import { Skeleton } from "@/components/ui/States";
import { AuthCard, AuthFrame } from "@/components/auth/AuthChrome";
import { LoadingStatus, Repeat, SkeletonLine } from "./parts";

/**
 * The account sheet while it hydrates or checks a link (/login,
 * /auth/update-password): heading, two fields and the button, under the social
 * buttons when there are any.
 */
export function AuthSkeleton({
  label = "Loading sign in",
  intro = <SkeletonLine className="mt-1 h-6 justify-center" bar="h-3.5" width="w-56" />,
  social = false,
}: {
  label?: string;
  intro?: React.ReactNode;
  social?: boolean;
}) {
  return (
    <AuthFrame intro={intro}>
      <LoadingStatus label={label} />
      <AuthCard>
        <div aria-hidden>
          <Skeleton className="h-[34px] w-32" />
          <div className="mt-5 space-y-4">
            {social && <Skeleton className="mb-9 h-11 w-full rounded-md" />}
            <Repeat count={2}>
              {(i) => (
                <div key={i}>
                  <SkeletonLine className="mb-1.5 h-5" bar="h-3" width={i ? "w-16" : "w-12"} />
                  <Skeleton className="h-11 w-full rounded-md" />
                </div>
              )}
            </Repeat>
            <Skeleton className="h-11 w-full rounded-md" />
          </div>
        </div>
      </AuthCard>
    </AuthFrame>
  );
}
