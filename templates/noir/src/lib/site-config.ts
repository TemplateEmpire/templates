import { SITE_CONFIG as SITE } from "./site";

export const SITE_CONFIG = {
  ...SITE,
  legalEntity: {
    companyName: SITE.legalEntity.companyName,
    companyNumber: SITE.legalEntity.companyNumber,
    placeOfRegistration: SITE.legalEntity.placeOfRegistration,
    registeredAddress: SITE.legalEntity.registeredAddress,
    jurisdiction: SITE.legalEntity.jurisdiction,
    vatNumber: SITE.legalEntity.vatNumber,
    regulator: SITE.legalEntity.regulator,
    regulatorNumber: SITE.legalEntity.regulatorNumber,
  },
  regions: SITE.regions,
  compliance: SITE.compliance,
  cookieConsent: SITE.cookieConsent,
} as const;
