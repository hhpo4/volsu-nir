import { ROUTES } from "@/shared/config";
import { ArrowRight } from "@/shared/ui/ArrowRight";
import { HeadingAccent } from "@/shared/ui/HeadingAccent";
import { ButtonLink } from "@/shared/ui/Button";
import { RouteStatus } from "@/shared/ui/RouteStatus";

export function NotFoundPage() {
  return (
    <RouteStatus
      code="404"
      title={<>Страница <HeadingAccent variant="marker">не найдена</HeadingAccent></>}
      description="Проверь адрес или вернись на главную, чтобы продолжить."
    >
      <ButtonLink href={ROUTES.home}>
        На главную <ArrowRight />
      </ButtonLink>
    </RouteStatus>
  );
}
