import { getDb } from "../db";
import { users } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import * as pushService from "../push/pushService";
import { notifyOwner } from "../_core/notification";

/**
 * Team Notification Service
 * 
 * Sends notifications to Team Leaders when their team members perform actions
 */

export interface TeamNotificationPayload {
  teamLeaderId: number;
  agentId: number;
  agentName: string;
  type: "new_property" | "whatsapp_contact" | "property_sold" | "property_rented";
  propertyId?: number;
  propertyTitle?: string;
  additionalData?: Record<string, any>;
}

/**
 * Get Team Leader info by ID
 */
async function getTeamLeaderInfo(teamLeaderId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      whatsappPhone: users.whatsappPhone,
    })
    .from(users)
    .where(eq(users.id, teamLeaderId))
    .limit(1);

  return result[0] || null;
}

/**
 * Generate notification message based on type
 */
function generateNotificationMessage(payload: TeamNotificationPayload): {
  title: string;
  body: string;
  url?: string;
} {
  const { agentName, type, propertyTitle, propertyId } = payload;

  switch (type) {
    case "new_property":
      return {
        title: "Nueva propiedad publicada",
        body: `${agentName} ha publicado una nueva propiedad: ${propertyTitle || "Sin título"}`,
        url: propertyId ? `/properties/${propertyId}` : "/team-stats",
      };

    case "whatsapp_contact":
      return {
        title: "Nuevo contacto de WhatsApp",
        body: `${agentName} ha recibido un contacto de WhatsApp para: ${propertyTitle || "una propiedad"}`,
        url: "/team-stats",
      };

    case "property_sold":
      return {
        title: "Propiedad vendida",
        body: `${agentName} ha vendido: ${propertyTitle || "una propiedad"}`,
        url: propertyId ? `/properties/${propertyId}` : "/team-stats",
      };

    case "property_rented":
      return {
        title: "Propiedad alquilada",
        body: `${agentName} ha alquilado: ${propertyTitle || "una propiedad"}`,
        url: propertyId ? `/properties/${propertyId}` : "/team-stats",
      };

    default:
      return {
        title: "Actividad del equipo",
        body: `${agentName} ha realizado una acción en el sistema`,
        url: "/team-stats",
      };
  }
}

/**
 * Send notification to Team Leader
 */
export async function notifyTeamLeader(payload: TeamNotificationPayload): Promise<boolean> {
  try {
    const teamLeader = await getTeamLeaderInfo(payload.teamLeaderId);
    if (!teamLeader) {
      console.log(`[TeamNotification] Team Leader ${payload.teamLeaderId} not found`);
      return false;
    }

    const message = generateNotificationMessage(payload);

    // Send push notification
    const pushResult = await pushService.sendPushNotification(payload.teamLeaderId, {
      title: message.title,
      body: message.body,
      icon: "/logo.png",
      tag: `team-${payload.type}-${payload.agentId}`,
      data: {
        url: message.url,
        type: payload.type,
        agentId: payload.agentId,
        propertyId: payload.propertyId,
      },
    });

    console.log(`[TeamNotification] Push sent to Team Leader ${teamLeader.name}: ${pushResult.success} success, ${pushResult.failed} failed`);

    return pushResult.success > 0;
  } catch (error) {
    console.error("[TeamNotification] Error sending notification:", error);
    return false;
  }
}

/**
 * Notify Team Leader when agent publishes a new property
 */
export async function notifyTeamLeaderNewProperty(
  teamLeaderId: number,
  agentId: number,
  agentName: string,
  propertyId: number,
  propertyTitle: string
): Promise<boolean> {
  return notifyTeamLeader({
    teamLeaderId,
    agentId,
    agentName,
    type: "new_property",
    propertyId,
    propertyTitle,
  });
}

/**
 * Notify Team Leader when agent receives WhatsApp contact
 */
export async function notifyTeamLeaderWhatsAppContact(
  teamLeaderId: number,
  agentId: number,
  agentName: string,
  propertyId: number,
  propertyTitle: string
): Promise<boolean> {
  return notifyTeamLeader({
    teamLeaderId,
    agentId,
    agentName,
    type: "whatsapp_contact",
    propertyId,
    propertyTitle,
  });
}

/**
 * Notify Team Leader when property is sold
 */
export async function notifyTeamLeaderPropertySold(
  teamLeaderId: number,
  agentId: number,
  agentName: string,
  propertyId: number,
  propertyTitle: string
): Promise<boolean> {
  return notifyTeamLeader({
    teamLeaderId,
    agentId,
    agentName,
    type: "property_sold",
    propertyId,
    propertyTitle,
  });
}

/**
 * Notify Team Leader when property is rented
 */
export async function notifyTeamLeaderPropertyRented(
  teamLeaderId: number,
  agentId: number,
  agentName: string,
  propertyId: number,
  propertyTitle: string
): Promise<boolean> {
  return notifyTeamLeader({
    teamLeaderId,
    agentId,
    agentName,
    type: "property_rented",
    propertyId,
    propertyTitle,
  });
}

/**
 * Get agent's Team Leader ID
 */
export async function getAgentTeamLeaderId(agentId: number): Promise<number | null> {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select({ teamLeaderId: users.teamLeaderId })
    .from(users)
    .where(eq(users.id, agentId))
    .limit(1);

  return result[0]?.teamLeaderId || null;
}
