import { describe, expect, it } from "vitest";
import { getTelUrl, getWhatsAppUrl, normalizeWhatsAppNumber } from "@/lib/phone";

describe("normalização de telefone para WhatsApp e ligação", () => {
  it("remove caracteres não numéricos e adiciona prefixo 55 quando faltar", () => {
    expect(normalizeWhatsAppNumber("(11) 99876-5432")).toBe("5511998765432");
    expect(getWhatsAppUrl("(11) 99876-5432")).toBe("https://wa.me/5511998765432");
  });

  it("mantém o prefixo 55 quando já estiver presente", () => {
    expect(normalizeWhatsAppNumber("+55 21 98765-4321")).toBe("5521987654321");
    expect(getWhatsAppUrl("+55 21 98765-4321")).toBe("https://wa.me/5521987654321");
  });

  it("retorna null para valores vazios ou sem dígitos", () => {
    expect(normalizeWhatsAppNumber("")).toBeNull();
    expect(normalizeWhatsAppNumber("   --- ")).toBeNull();
    expect(getWhatsAppUrl(null)).toBeNull();
  });

  it("gera link tel: apenas com dígitos", () => {
    expect(getTelUrl("(11) 99876-5432")).toBe("tel:11998765432");
    expect(getTelUrl("")).toBeNull();
  });
});