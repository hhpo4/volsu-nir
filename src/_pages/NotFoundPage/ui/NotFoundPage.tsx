import Link from "next/link";
import { ROUTES } from "@/shared/config";

export function NotFoundPage() {
  return (
    <>
      <h1>Страница не найдена</h1>
      <p>
        <Link href={ROUTES.directions}>Вернуться к направлениям</Link>
      </p>
    </>
  );
}
