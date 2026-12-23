import type common from "../../public/locales/en/common.json";
import type facts from "../../public/locales/en/facts.json";
import type missions from "../../public/locales/en/missions.json";
import type planets from "../../public/locales/en/planets.json";
import type universe from "../../public/locales/en/universe.json";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    fallbackNS: "common";
    resources: {
      common: typeof common;
      planets: typeof planets;
      missions: typeof missions;
      universe: typeof universe;
      facts: typeof facts;
    };
  }
}
