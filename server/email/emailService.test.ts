import { describe, it, expect } from "vitest";
import {
  generatePriceAlertEmailHtml,
  generatePriceAlertEmailText,
} from "./emailService";

describe("Email Service", () => {
  describe("generatePriceAlertEmailHtml", () => {
    it("should generate HTML email for price decrease", () => {
      const html = generatePriceAlertEmailHtml(
        "Juan Pérez",
        "Casa en Pocitos",
        "Montevideo, Pocitos",
        200000,
        180000,
        -10,
        "USD",
        "https://bottapropiedades.com.uy/properties/123"
      );

      expect(html).toContain("Juan Pérez");
      expect(html).toContain("Casa en Pocitos");
      expect(html).toContain("Montevideo, Pocitos");
      expect(html).toContain("200.000"); // Price format
      expect(html).toContain("180.000"); // Price format
      expect(html).toContain("10.0%");
      expect(html).toContain("bajó");
      expect(html).toContain("https://bottapropiedades.com.uy/properties/123");
    });

    it("should generate HTML email for price increase", () => {
      const html = generatePriceAlertEmailHtml(
        "María García",
        "Apartamento en Carrasco",
        "Montevideo, Carrasco",
        150000,
        165000,
        10,
        "USD",
        "https://bottapropiedades.com.uy/properties/456"
      );

      expect(html).toContain("María García");
      expect(html).toContain("Apartamento en Carrasco");
      expect(html).toContain("150.000"); // Price format
      expect(html).toContain("165.000"); // Price format
      expect(html).toContain("10.0%");
      expect(html).toContain("subió");
    });

    it("should include Botta Propiedades branding", () => {
      const html = generatePriceAlertEmailHtml(
        "Test User",
        "Test Property",
        "Test Address",
        100000,
        90000,
        -10,
        "USD",
        "https://example.com"
      );

      expect(html).toContain("Botta Propiedades");
      // Footer includes copyright text
      expect(html).toContain("© 2026 Botta Propiedades");
    });
  });

  describe("generatePriceAlertEmailText", () => {
    it("should generate plain text email for price decrease", () => {
      const text = generatePriceAlertEmailText(
        "Juan Pérez",
        "Casa en Pocitos",
        "Montevideo, Pocitos",
        200000,
        180000,
        -10,
        "USD",
        "https://bottapropiedades.com.uy/properties/123"
      );

      expect(text).toContain("Juan Pérez");
      expect(text).toContain("Casa en Pocitos");
      expect(text).toContain("Montevideo, Pocitos");
      expect(text).toContain("200.000"); // Price format
      expect(text).toContain("180.000"); // Price format
      expect(text).toContain("10.0%");
      expect(text).toContain("bajó");
      expect(text).toContain("https://bottapropiedades.com.uy/properties/123");
    });

    it("should generate plain text email for price increase", () => {
      const text = generatePriceAlertEmailText(
        "María García",
        "Apartamento en Carrasco",
        "Montevideo, Carrasco",
        150000,
        165000,
        10,
        "USD",
        "https://bottapropiedades.com.uy/properties/456"
      );

      expect(text).toContain("María García");
      expect(text).toContain("Apartamento en Carrasco");
      expect(text).toContain("150.000"); // Price format
      expect(text).toContain("165.000"); // Price format
      expect(text).toContain("10.0%");
      expect(text).toContain("subió");
    });

    it("should include notification preferences info", () => {
      const text = generatePriceAlertEmailText(
        "Test User",
        "Test Property",
        "Test Address",
        100000,
        90000,
        -10,
        "USD",
        "https://example.com"
      );

      expect(text).toContain("preferencias de notificación");
    });
  });
});
