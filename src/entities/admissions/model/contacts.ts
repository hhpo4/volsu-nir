import contacts from "./contacts.json";

export type AdmissionContactScope = keyof typeof contacts;

export function getAdmissionContacts(scope: AdmissionContactScope) {
  return contacts[scope];
}

export const admissionsChannels = {
  whatsapp: {
    icon: "whatsapp",
    value: "+7 927 521-38-38",
    label: "WhatsApp",
    href: "https://wa.me/79275213838",
  },
  phone: {
    icon: "phone",
    value: "8 (8442) 40-55-47",
    label: "Приёмная комиссия",
    href: "tel:+78442405547",
  },
  email: {
    icon: "mail",
    value: "priem@volsu.ru",
    label: "Почта приёмной комиссии",
    href: "mailto:priem@volsu.ru",
  },
} as const;
