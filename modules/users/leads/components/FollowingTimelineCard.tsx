import { Text, View, type LayoutChangeEvent } from "react-native";
import type { BackendLeadV2FollowingRecord } from "@/lib/api";
import {
  isFollowingImageAttachment,
  loadFollowingImagePreview,
} from "../hooks/useFollowingAttachmentImage";
import {
  FollowingImageAttachment,
  type FollowingImagePreview,
} from "./FollowingImageAttachment";
import { styles } from "../screens/styles/LeadsFollowingsScreen.styles";

type Props = {
  following: BackendLeadV2FollowingRecord;
  authToken: string | null;
  onOpenImages: (images: FollowingImagePreview[]) => void;
  authorLabel?: string;
  publicationStatus?: string;
  alignment?: "left" | "right";
  onLayout?: (event: LayoutChangeEvent) => void;
};

export function FollowingTimelineCard({
  following,
  authToken,
  onOpenImages,
  authorLabel,
  publicationStatus,
  alignment = "left",
  onLayout,
}: Props) {
  const outgoing = alignment === "right";
  const imageAttachments = following.attachments.filter(
    isFollowingImageAttachment,
  );
  const otherAttachments = following.attachments.filter(
    (attachment) => !isFollowingImageAttachment(attachment),
  );
  const firstImage = imageAttachments[0];

  return (
    <View
      onLayout={onLayout}
      style={[
        styles.timeLineContainer,
        styles.alignedTimeline,
        outgoing ? styles.outgoingTimeline : styles.incomingTimeline,
      ]}
    >
      <View style={styles.circlesContainer}>
        <View
          style={[
            styles.centerCirclesContainer,
            outgoing && styles.outgoingTimeline,
          ]}
        >
          <View style={styles.firstCircle}>
            <View style={styles.centerLitteCircle} />
          </View>
          <View style={styles.bigCircleIcon} />
        </View>
      </View>
      <View style={styles.cardContainer}>
        <View
          style={[
            styles.headerCardContainer,
            { justifyContent: "space-between", gap: 8 },
          ]}
        >
          <View style={styles.headerTimeContainer}>
            <Text style={styles.dateText}>
              {formatDate(following.createdAt)}
            </Text>
            <Text style={styles.timeText}>
              {formatTime(following.createdAt)}
            </Text>
          </View>
          {publicationStatus ? (
            <Text style={styles.timeText}>{publicationStatus}</Text>
          ) : null}
        </View>
        <Text style={styles.dateText}>
          {authorLabel ||
            (following.Agent
              ? `${following.Agent} · ${formatAuthorType(following.authorType)}`
              : formatAuthorType(following.authorType))}
        </Text>
        <View style={styles.followingContainer}>
          {firstImage ? (
            <FollowingImageAttachment
              attachment={firstImage}
              followingId={following.id}
              index={0}
              leadId={following.leadId}
              token={authToken}
              numAttachs={Math.max(imageAttachments.length - 1, 0)}
              onOpenImage={async (openedImage) => {
                const results = await Promise.allSettled(
                  imageAttachments.map((attachment, index) =>
                    index === 0
                      ? Promise.resolve(openedImage)
                      : loadFollowingImagePreview({
                          attachment,
                          followingId: following.id,
                          index,
                          leadId: following.leadId,
                          token: authToken,
                        }),
                  ),
                );
                onOpenImages(
                  results.flatMap((result) =>
                    result.status === "fulfilled" ? [result.value] : [],
                  ),
                );
              }}
            />
          ) : null}
          <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
            {following.text ? (
              <Text selectable style={styles.followingText}>
                {following.text}
              </Text>
            ) : null}
            {otherAttachments.map((attachment, index) => (
              <Text key={attachment._id || index} style={styles.followingText}>
                {attachment.filename || "Archivo adjunto"}
              </Text>
            ))}
            {!following.text && !following.attachments.length ? (
              <Text style={styles.followingText}>Seguimiento sin texto</Text>
            ) : null}
          </View>
        </View>
      </View>
    </View>
  );
}

function formatAuthorType(value: string) {
  if (value === "app") return "App";
  if (value === "notion") return "Notion";
  if (value === "coordinator") return "Coordinador";
  if (value === "agent") return "Asesor";
  return "Seguimiento";
}

function formatDate(value?: string) {
  if (!value) return "Sin fecha";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Sin fecha";
  if (date.toDateString() === new Date().toDateString()) return "Hoy";
  return date.toLocaleDateString("es-MX", { day: "2-digit", month: "short" });
}

function formatTime(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date
    .toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" })
    .toLowerCase();
}
