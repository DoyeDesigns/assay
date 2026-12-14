// A recorded run on Onyx (onyx-1), 8 December 2026. Block heights, sizes and
// transaction hashes are copied from the real gnokey output.
export interface Receipt {
  title: string;
  detail: string;
  outcome: "done" | "refused";
  height?: number;
  bytes?: number;
  deposit?: number; // ugnot
  hash?: string;
}

export const RECEIPTS: Receipt[] = [
  {
    title: "The first claim",
    detail: "hackathon vouches for poster under kyc-basic.",
    outcome: "done",
    height: 1712571,
    bytes: 3408,
    deposit: 340800,
    hash: "OXebqzXqppl2kD2D7uYzI2t4K+EVdw5SYNmvVwNR/BM=",
  },
  {
    title: "The claim is withdrawn",
    detail: "Only the issuer who made a claim can revoke it.",
    outcome: "done",
    height: 1712629,
    bytes: 30,
    deposit: 3000,
    hash: "zLkj2bdROv7HI7+JHp133ImOyi+ABexodjqz93+VnLs=",
  },
  {
    title: "Poster is turned away",
    detail: "Vouchboard asked Assay and got no valid kyc-basic claim. The chain refused the post before it was recorded.",
    outcome: "refused",
  },
  {
    title: "Vouched again",
    detail: "Re-attesting replaced the old record, so storage stays at one claim per issuer.",
    outcome: "done",
    height: 1712703,
    bytes: -30,
    deposit: -3000,
    hash: "OXELoeugqzLC4j6AJ7H5RQHvj9jtmtkACDwe90LHLH8=",
  },
  {
    title: "Poster posts",
    detail: "The same call now passes the check.",
    outcome: "done",
    height: 1712883,
    bytes: 2995,
    deposit: 299500,
    hash: "XUp9RM8U6Y/1AbHVAg7c0+XA8nyBvafIvHk6EHkqr6A=",
  },
  {
    title: "A second issuer speaks",
    detail: "issuer2 vouches for visitor. Vouchboard does not trust issuer2 yet.",
    outcome: "done",
    height: 1713193,
    bytes: 3411,
    deposit: 341100,
    hash: "FPbiWJ+8DIuoiWNeqLSSdWdi9J6IFOLGktubsuuFgB8=",
  },
  {
    title: "Visitor is turned away",
    detail: "The claim is valid, but its issuer is not on Vouchboard's list. The chain refused the post.",
    outcome: "refused",
  },
  {
    title: "The app extends its trust",
    detail: "Vouchboard's owner adds issuer2 to the list. Assay was not touched.",
    outcome: "done",
    height: 1713217,
    bytes: 118,
    deposit: 11800,
    hash: "Oj6Cw5Ovg5lliY/EfsZS0hev2uV1N/af1V3rDPrFqvE=",
  },
  {
    title: "Visitor posts",
    detail: "Same claim, same address, new answer.",
    outcome: "done",
    height: 1713224,
    bytes: 2994,
    deposit: 299400,
    hash: "L9zplS9hJT42wNxU+PBaU5i1tNMtsLjxrE1Tq26mej0=",
  },
];
