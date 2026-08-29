// @ts-check
import { module } from "@prisma/composer";
import erosisCertifyApiService from "./backend/service.mjs";

export default module("erosis-certify-api", ({ provision }) => {
  provision(erosisCertifyApiService, { id: "erosiscertifyapi" });
});
