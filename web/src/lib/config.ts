export const NAMESPACE = "g1ursccfsj3cxed57df3qkt92ekpexua4kv964ny";
export const REALM = `gno.land/r/${NAMESPACE}/assay/v0`;
export const BOARD = `gno.land/r/${NAMESPACE}/vouchboard/v0`;
export const PACKAGE = `gno.land/p/${NAMESPACE}/assay/v0`;
export const GNOWEB = "https://onyx.testnets.gno.land";
export const REPO_URL = "https://github.com/DoyeDesigns/assay";
export const SCHEMA = "kyc-basic";

// Override with VITE_RPC_URL when hosting without the /api/rpc function.
export const RPC_URL: string = (import.meta.env.VITE_RPC_URL as string | undefined) || "/api/rpc";

export interface Known {
  name: string;
  addr: string;
  note: string;
}

// Keys created during the live demo on Onyx.
export const ISSUERS: Known[] = [
  { name: "hackathon", addr: NAMESPACE, note: "Vouchboard's owner and first issuer" },
  { name: "issuer2", addr: "g1qetzrdaralhpjs3lcsq9t2yr2tqlf8r747xm70", note: "A second, independent issuer" },
];

export const PRESETS: Known[] = [
  { name: "visitor", addr: "g1vs8fg92wd3w9f8vf9q58u6ykzf4rxtqaar0ndg", note: "vouched for by issuer2" },
  { name: "poster", addr: "g1w9sw6p02z7eczr3ar2pa3w6a5hgt5c2rvp5zhr", note: "vouched for by hackathon" },
  { name: "no claims", addr: NAMESPACE, note: "the hackathon key, which cannot vouch for itself" },
];

export const short = (a: string) => (a.length > 14 ? `${a.slice(0, 7)}…${a.slice(-5)}` : a);
export const labelFor = (a: string) => [...ISSUERS, ...PRESETS].find((k) => k.addr === a)?.name;
