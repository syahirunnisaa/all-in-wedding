import { getT } from "@/lib/locale";
import { listVendors } from "@/lib/data";
import { SavedVendors } from "./SavedVendors";

export default async function SavedPage() {
  const { t } = await getT();
  const vendors = await listVendors();
  return <SavedVendors vendors={vendors} emptyCta={t("home.viewAll")} />;
}
