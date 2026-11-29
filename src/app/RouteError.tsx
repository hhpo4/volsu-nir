"use client";

import { ROUTES } from "@/shared/config";
import { Button, ButtonLink } from "@/shared/ui/Button";
import { HeadingAccent } from "@/shared/ui/HeadingAccent";
import { RouteStatus } from "@/shared/ui/RouteStatus";

export function RouteError({ retry }: { retry: () => void }) {
  return (
    <RouteStatus
      title={<>Не удалось <HeadingAccent variant="marker">открыть страницу</HeadingAccent></>}
      description="Попробуй загрузить её ещё раз или вернись на главную."
    >
      <Button onClick={retry}>Попробовать снова</Button>
      <ButtonLink variant="secondary" href={ROUTES.home}>На главную</ButtonLink>
    </RouteStatus>
  );
}
