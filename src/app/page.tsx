import { getDirections } from "@/entities/direction";
import { DirectionsPage } from "@/pages/DirectionsPage";

export default function Page() {
  return <DirectionsPage directions={getDirections()} />;
}
