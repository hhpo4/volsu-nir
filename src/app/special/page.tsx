import { redirect } from "next/navigation";
import { ROUTES } from "@/shared/config";

// Особые категории сдают те же внутренние экзамены: отдельной страницы больше нет.
export default function Page() {
  redirect(ROUTES.special);
}
