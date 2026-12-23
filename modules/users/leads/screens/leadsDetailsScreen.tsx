import { useMemo, useState } from "react";
import { icons, logos } from "@/assets";
import {
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { leadTrackingStatusCards } from "../constants/lead-tracking-layout";
import { isLeadStatus } from "../constants/lead-tracking-statuses";

import { useHideBottomNav } from "@/lib/navigation/bottom-nav-visibility";
import { useSessionDomain } from "@/contexts/auth/use-session-domain";

import type { SelectedLead } from "@/modules/users/leads/types/leads.model";
import {
  formatLeadStatus,
  getLeadPropertyLabel,
  getLeadBudgetLabel,
} from "../utils/leads-principal-utils";
import { styles } from "./styles/LeadsDetailsScreen";
import { BackendLeadV2FollowingRecord } from "@/lib/api";
import { isFollowingImageAttachment } from "@/modules/users/leads/hooks/useFollowingAttachmentImage";
import {
  FollowingImageAttachment,
  type FollowingImagePreview,
} from "@/modules/users/leads/components/FollowingImageAttachment";
import { FollowingImagePreviewModal } from "@/modules/users/leads/components/FollowingImagePreviewModal";
import { AppointmentCreateFlow } from "@/modules/users/main/components/AppointmentCreateFlow";
import { CreateLeadFollowingModal } from "@/modules/users/leads/components/CreateLeadFollowingModal";
import {
  formatDateFollowing,
  formatTime,
} from "@/modules/users/main/utils/dashboard-formatters";
import {
  openPhoneCall,
  openWhatsApp,
} from "@/modules/users/main/utils/dashboard-formatters";
import { SafeAreaView } from "react-native-safe-area-context";
type LeadDetailScreenProps = {
  lead: SelectedLead;
  mode?: "coordinator" | "advisor";
  canManageLead?: boolean;
  onBack: () => void;
  onViewFollowUps: () => void;
  followings?: BackendLeadV2FollowingRecord[];
  followingsError?: string | null;
  isLoadingFollowings?: boolean;
  onReloadFollowings?: () => Promise<void> | void;
};

export function LeadDetailScreen({
  lead,
  mode = "coordinator",
  canManageLead = mode === "advisor",
  onBack,
  onViewFollowUps,
  followings,
  followingsError,
  isLoadingFollowings,
  onReloadFollowings,
}: LeadDetailScreenProps) {
  useHideBottomNav();
  const { authToken } = useSessionDomain();
  const [previewImage, setPreviewImage] =
    useState<FollowingImagePreview | null>(null);
  const [isAppointmentModalVisible, setIsAppointmentModalVisible] =
    useState(false);
  const [isFollowingModalVisible, setIsFollowingModalVisible] = useState(false);
  const propertyName = getLeadPropertyLabel(lead);
  const statusCard = leadTrackingStatusCards.find((card) =>
    isLeadStatus(lead.status, card.title),
  );
  const statusBackground = statusCard?.color ?? "#fa7878";
  const statusAccent =
    statusCard?.iconFill ??
    statusCard?.iconColor ??
    statusCard?.countColor ??
    "#b12d2d";
  const latestFollowings = useMemo(() => {
    return [...(followings || [])]
      .sort((current, next) => {
        const currentDate = new Date(current.createdAt || 0).getTime();
        const nextDate = new Date(next.createdAt || 0).getTime();

        return nextDate - currentDate;
      })
      .slice(0, 3);
  }, [followings]);

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoContainer}>
          <Pressable style={styles.backButton} onPress={onBack}>
            <icons.BackButton />
          </Pressable>
          <logos.irsPrincipal />
        </View>
        <View style={styles.headerContainer}>
          <Text style={styles.title}>Detalle del lead</Text>
          <Text style={styles.subtitle}>Seguimiento de {lead.name}</Text>
        </View>
        <View style={styles.rowBlock}>
          <View style={styles.informationContainer}>
            <View style={styles.headerInformationContainer}>
              <View
                style={[
                  styles.profileAvatarContainer,
                  { backgroundColor: statusBackground },
                ]}
              >
              </View>
              <View style={styles.dataLeadContainer}>
                <Text
                  style={styles.nameLead}
                  numberOfLines={2}
                  lineBreakMode="tail"
                >
                  {lead.name}
                </Text>
                <Text style={styles.placeLead}>{propertyName}</Text>
                <View
                  style={[
                    styles.statusBar,
                    {
                      backgroundColor: statusBackground,
                      borderColor: statusCard?.countColor ?? statusAccent,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: statusAccent },
                    ]}
                  />
                  <Text style={styles.statusText}>
                    {formatLeadStatus(lead.status)}{" "}
                  </Text>
                </View>
                <View style={styles.typeLeadContainer}>
                  <View style={styles.typeLead}>
                    <Text style={styles.sourceText}>
                      {formatLeadSource(lead.origin)}{" "}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
            <View style={styles.tableInformation}>
              {" "}

              <View
                style={[styles.lineInformation, styles.lineInformationNoBor]}
              >
                <View style={styles.lineInformationInterior}>
                  {lead.phone ? (
                    <Text style={styles.informationText}>{lead.phone}</Text>
                  ) : (
                    <Text style={styles.informationText}>
                      Telefono sin registrar{" "}
                    </Text>
                  )}
                </View>
                <View style={styles.lineInformationInterior}>
                  <Text style={styles.informationText}>Presupuesto: {getLeadBudgetLabel(lead)}</Text>
                </View>
                <View style={styles.lineInformationInteriorLast}>
                  <Text style={styles.informationText}>Forma de pago: {lead.typePayment || "Sin registrar"}</Text>
                </View>
              </View>
              <View
                style={[styles.lineInformation, styles.lineInformationEdge]}
              >
                <View style={styles.lineInformationInterior}>
                  {lead.email ? (
                    <Text
                      style={[
                        styles.informationText,
                        styles.informationTextRight,
                      ]}
                    >
                      {lead.email}
                    </Text>
                  ) : (
                    <Text
                      style={[
                        styles.informationText,
                        styles.informationTextRight,
                      ]}
                    >
                      Correo sin registrar{" "}
                    </Text>
                  )}
                </View>
                <View style={styles.lineInformationInterior}>
                  <Text
                    style={[
                      styles.informationText,
                      styles.informationTextRight,
                    ]}
                  >
                    Zona preferida: {lead.interestZone || "Sin registrar"}
                  </Text>
                </View>
              </View>
            </View>
          </View>
          <View style={styles.informationContainer}>
            <Text style={styles.informationText}>Asesor: {lead.agent || "Sin asesor"}</Text>
            <Text style={styles.informationText}>Primer contacto: {lead.firstContact ? formatLeadDataDate(lead.firstContact) : "Sin registrar"}</Text>
            <Text style={styles.informationText}>Ultimo contacto: {lead.lastContactDate ? formatLeadDataDate(lead.lastContactDate) : "Sin registrar"}</Text>
            <Text style={styles.informationText}>Nacionalidad: {lead.nationality || "Sin registrar"}</Text>
            <Text style={styles.informationText}>Edad: {lead.age ?? "Sin registrar"}</Text>
            <Text style={styles.informationText}>Nacimiento: {lead.birthDate ? formatLeadDataDate(lead.birthDate) : "Sin registrar"}</Text>
            <Text style={styles.informationText}>Fecha de inicio: {lead.startDate ? formatLeadDataDate(lead.startDate) : "Sin registrar"}</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.contentButtons}
            >
              <Pressable
                style={styles.optionButton}
                onPress={() => openWhatsApp(lead.phone)}
              >
                <icons.WhatsAppIcon />
                <Text style={styles.optionText}>Whatsapp </Text>
              </Pressable>

              <Pressable
                style={styles.optionButton}
                onPress={() => openPhoneCall(lead.phone)}
              >
                <icons.Phone />
                <Text style={styles.optionText}>Llamar </Text>
              </Pressable>

              <Pressable
                style={styles.optionButton}
                onPress={() => setIsAppointmentModalVisible(true)}
              >
                <icons.CalendarAction />
                <Text style={styles.optionText}>Agendar Cita </Text>
              </Pressable>


            </ScrollView>
          </View>
{/*<View style={[styles.informationContainer]}>
            <View style={[styles.headerIAInformation]}>
              <icons.BackButton/>
              <Text>Acompañamiento de IA </Text> ##aun no mantiene funcionalidad, estos es solo para tenerlo a futuro
            </View>
            <View style={styles.iaRecommendationsContainer}>
              {recommendations.length === 0 ? (
                <View style={styles.invalidInformationContainer}>
                  <icons.BackButton/>
                  <Text style={styles.invalidInformationText}>
                    Aun no tienes recomendaciones disponibles
                  </Text>
                </View>
              ): (
                recommendations.map((recommendation, Index) => {
                  const isLast = Index === recommendations.length - 1
                  return(
                    <View
                      key={recommendation.id}
                      style={[styles.recommendationBlock, isLast && styles.recommendationBlockLast]}
                    >
                      <icons.BackButton/>
                      <View style={styles.recommendationTextContainer}>
                        <Text style={styles.recommendationTitle}>{recommendation.titulo}</Text>
                        <Text style={styles.recommendationSubtitle}>{recommendation.descripcion}</Text>
                      </View>
                    </View>
                  )
                })
              )}
            </View>
            <View style={styles.iaAnnotation}>
              <icons.BackButton/>
              <Text style={styles.iaAnnotationText}>Nota de ia: {iaAnnotation}</Text>
            </View>
          </View>*/}
          <View style={styles.informationContainer}>
            <Text>Historial de seguimiento</Text>
            {isLoadingFollowings ? (
              <Text>Cargando seguimientos...</Text>
            ) : followingsError ? (
              <Pressable onPress={onReloadFollowings}>
                <Text>{followingsError}</Text>
                <Text>Presiona para intentar de nuevo</Text>
              </Pressable>
            ) : followings?.length === 0 ? (
              <Text>Sin seguimientos para mostrar</Text>
            ) : (
              latestFollowings?.map((following, Index) => {
                const isLast = Index === latestFollowings.length - 1;
                const imageAttachments = following.attachments.filter(
                  isFollowingImageAttachment,
                );

                return (
                  <View key={following.id} style={styles.timelineItem}>
                    <View style={styles.timelineRail}>
                      <View style={styles.timelineDot} />

                      {!isLast && <View style={styles.timelineLine} />}
                    </View>

                    <View style={styles.timelineContent}>
                      <View style={styles.timelineHeader}>
                        <View style={styles.timelineHeaderLeft}>
                          <Text style={styles.timelineDate}>
                            {formatDateFollowing(following.createdAt)}
                          </Text>
                          {/*<Text style={styles.timelineType}>
                            Sin nota
                          </Text>*/}
                        </View>
                        <Text style={styles.timelineTime}>
                          {formatTime(following.createdAt)}
                        </Text>
                      </View>
                      <Text style={styles.timelineDescription}>
                        {following.text}
                      </Text>
                      {imageAttachments.length > 0 ? (
                        <ScrollView
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={styles.attachmentList}
                        >
                          {imageAttachments.map(
                            (attachment, attachmentIndex) => (
                              <FollowingImageAttachment
                                attachment={attachment}
                                followingId={following.id}
                                index={attachmentIndex}
                                key={
                                  attachment._id ||
                                  attachment.storageKey ||
                                  `${following.id}-${attachmentIndex}`
                                }
                                leadId={following.leadId || lead.id}
                                onOpenImage={setPreviewImage}
                                token={authToken}
                              />
                            ),
                          )}
                        </ScrollView>
                      ) : null}
                    </View>
                  </View>
                );
              })
            )}
          </View>
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 12 }}>
        <View style={styles.bottomButtons}>
          <Pressable style={styles.followingButton} onPress={onViewFollowUps}>
            <Text style={styles.buttonText}>Ver seguimiento </Text>
          </Pressable>
          {/*<Pressable style={styles.iaButton}>
            <icons.BackButton/>
            <Text style={styles.buttonText}>Usar IA</Text>
          </Pressable>*/}
          <Pressable
            style={styles.seeFollowingsButton}
            onPress={() => setIsFollowingModalVisible(true)}
          >
            <Text style={[styles.buttonText, styles.whiteColor]}>
              Registrar seguimiento{" "}
            </Text>
          </Pressable>
        </View>
      </View>
      <FollowingImagePreviewModal
        image={previewImage}
        onClose={() => setPreviewImage(null)}
      />
      {isAppointmentModalVisible ? (
        <AppointmentCreateFlow
          initialLead={lead}
          visible
          onClose={() => setIsAppointmentModalVisible(false)}
        />
      ) : null}
      {isFollowingModalVisible ? (
        <CreateLeadFollowingModal
          leadId={lead.id}
          visible
          onClose={() => setIsFollowingModalVisible(false)}
          onCreated={onReloadFollowings}
        />
      ) : null}


    </SafeAreaView>
  );
}

// funciones de apoyo (utils) que apoyan a que algunas funcionalidades esten completas tales como normalizacion de estatus de leads, formateo de fecha, formateo de numero de telefono y apoyo para enviar al whatssap, son funcionales y con uso constante por lo que por ahora se mantiene hasta moverlos a sus espacios especificos

function formatLeadSource(source?: string) {
  if (!source) return "Sin origen";

  return source.trim().toLowerCase() === "appointment"
    ? "Creado por cita "
    : source;
}

function formatLeadDataDate(value: string) {
  return formatDateFollowing(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value);
}
