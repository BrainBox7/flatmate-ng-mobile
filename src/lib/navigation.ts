
import type { Href, useRouter } from 'expo-router';

// EXPLAIN: "the type of whatever useRouter() returns", so we do not have to spell it out.
type AppRouter = ReturnType<typeof useRouter>;

export function resetTo(router: AppRouter, href: Href) {
  // canDismiss() is false when the stack has only one screen, so there is nothing to clear.
  if (router.canDismiss()) router.dismissAll();
  router.replace(href);
}
