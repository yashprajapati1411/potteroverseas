import { origin } from "./seo";

export const salesInbox = "contact@potteroverseas.com";

type Enquiry = {
  ref: string;
  type: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  country: string;
  whatsapp: string;
  details: Record<string, string>;
  items: {
    name: string;
    variant: string;
    quantity: number;
    unit: string;
    custom: string;
    sample: boolean;
  }[];
};

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export function enquiryMail(row: Enquiry, sales: boolean) {
  const { ref, details } = row;
  if (!sales)
    return {
      to: [row.email],
      reply_to: salesInbox,
      subject: "Potter Overseas | Enquiry received " + ref,
      text:
        "Thank you for contacting Potter Overseas. We received your enquiry and will review your requirements.\n\nYour reference is " +
        ref +
        ".\n\nTo add details, reply to this email with your reference.\n\nPotter Overseas\n" +
        salesInbox,
    };
  const title = row.type === "Quote" ? "Quote request" : row.type + " enquiry";
  const sections: [string, [string, string][]][] = [
    [
      "Buyer",
      [
        ["Name", row.name],
        ["Company", row.company],
        ["Contact number", row.phone],
        ["Email", row.email],
        ["Country", row.country],
        ["WhatsApp", row.whatsapp],
      ],
    ],
    [
      "Requested products",
      row.items.map((item, i) => [
        i + 1 + ". " + item.name,
        [
          item.quantity.toLocaleString("en-US") + " " + item.unit,
          item.variant,
          item.sample && "Sample requested",
          item.custom,
        ]
          .filter(Boolean)
          .join(" · "),
      ]),
    ],
    [
      "Delivery and requirements",
      [
        ["Destination port", details.port],
        ["Delivery date", details.date],
        ["Incoterms", details.terms],
        ["Packaging", details.packaging],
        ["Private label", details.label],
        ["Message", details.message],
      ],
    ],
  ];
  const admin = origin + "/admin";
  let text = title + " | " + ref;
  let html =
    '<div style="max-width:620px;margin:auto;font:15px/1.55 Arial,sans-serif;color:#38221b">' +
    '<div style="background:#392018;color:#fff7eb;padding:24px"><b>POTTER OVERSEAS</b><h1 style="margin:8px 0;font:32px Georgia,serif">' +
    escapeHtml(title) +
    "</h1>" +
    escapeHtml(ref) +
    "</div>";
  for (const [heading, values] of sections) {
    const fields = values.filter(([, v]) => v);
    if (!fields.length) continue;
    text += "\n\n" + heading.toUpperCase();
    html +=
      '<h2 style="font-size:18px;color:#873e2e;margin:24px 0 6px">' +
      heading +
      '</h2><table style="border-collapse:collapse;table-layout:fixed;width:100%;font-size:14px;text-align:left">';
    for (const [key, value] of fields) {
      text += "\n" + key + " — " + value;
      const style =
        'style="padding:8px 4px;vertical-align:top;border-bottom:1px solid #e8ded7;overflow-wrap:anywhere"';
      html +=
        '<tr><th width="39%" ' +
        style +
        ">" +
        escapeHtml(key) +
        "</th><td " +
        style +
        ">" +
        escapeHtml(value).replace(/\r?\n/g, "<br>") +
        "</td></tr>";
    }
    html += "</table>";
  }
  return {
    to: [salesInbox],
    reply_to: row.email,
    subject:
      title +
      " | " +
      ref +
      " | " +
      row.company.replace(/[\r\n\t]/g, " ").slice(0, 80),
    html:
      html +
      '<p><a style="color:#873e2e" href="' +
      escapeHtml(admin) +
      '">Open staff dashboard</a></p></div>',
    text: text + "\n\nStaff dashboard\n" + admin,
  };
}
