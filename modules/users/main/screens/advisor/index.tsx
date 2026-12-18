import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePathname, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";

import { icons } from "@/assets";
import { generalColors } from "@/theme";
import LogoIRSPrincipal from "@/assets/logoIRSprincipal.svg";

import { useSessionDomain } from "@/contexts/auth/use-session-domain";
import { formatCurrentDashboardDate } from "@/modules/users/main/utils/dashboard-formatters";

import { AppointmentCreateFlow } from "../../components/AppointmentCreateFlow";
import { styles } from "./AdvisorScreen.styles";
import { useOperationMode, useDashboardAreaConfig } from "@/modules/settings";

import {
  useDashboardCalendar,
  useDashboardProfile,
  usePropertyCounts,
} from "../../hooks";

import {
  ProfileHeader,
  HeroCardsSection,
  AppointmentsSection,
} from "../../components/Advisors";
import { AppointmentUpdateFlow } from "../../hooks/useAppointmentUpdateFlow";

WebBrowser.maybeCompleteAuthSession();

export type UserDashboardArea = "adviser" | "coordinator";

type UserDashboardScreenProps = {
  area: UserDashboardArea;
};

export function UserDashboardScreen({ area }: UserDashboardScreenProps) {
  const { operationMode, capabilities } = useOperationMode();
  const areaConfig = useDashboardAreaConfig(area);
  const router = useRouter();
  const pathname = usePathname();
  const { authToken, isCoordinator } = useSessionDomain();

  const { advisorInitials, advisorName, profileAvatarUri, profileImageUpload } =
    useDashboardProfile({ fallbackName: areaConfig.fallbackName });
  const [isPropertyShortcutVisible, setIsPropertyShortcutVisible] =
    useState(false);

  const { counts, developmentCount, error: countsError, retry: retryCounts } = usePropertyCounts();

  const {
    calendarMessage,
    isAppointmentModalVisible,
    isCalendarLoading,
    loadGoogleCalendarAppointments,
    setIsAppointmentModalVisible,
    visibleCalendarAppointments,
    selectedAppointment,
    isAppointmentInformationVisible,
    isEditionSectionVisible,
    selectAppointment,
    openAppointmentEdition,
    closeAppointmentEdition,
    closeAppointmentInformation,
    handleDeleteAppointment,
  } = useDashboardCalendar({
    authToken,
    capabilities,
    returnPath: pathname,
  });

  const openPropertiesCatalog = (type: "rent" | "sale" | "developments") => {
    router.push(`${areaConfig.basePath}/properties-list?type=${type}` as never);
  };

  const openCalendarScreen = () => {
    router.push(`${areaConfig.basePath}/date` as never);
  };

  const handleOpenAppointmentModal = () => {
    setIsAppointmentModalVisible(true);
  };

  const handleCloseAppointmentModal = () => {
    setIsAppointmentModalVisible(false);
  };

  const heroColors = useMemo(
    () => ({
      rent: {
        backgroundColor: generalColors.rentColor,
        accentColor: "#d4b66f",
        textColor: "#ffffff",
      },
      sale: {
        backgroundColor: generalColors.saleColor,
        accentColor: "#d4b66f",
        textColor: "#ffffff",
      },
      development: {
        backgroundColor: generalColors.development,
        accentColor: "#d4b66f",
        textColor: "#ffffff",
      }
    }),
    [],
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["left", "right", "bottom"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mostrar pantallas de pruebas"
          onPress={() =>
            setIsPropertyShortcutVisible((isVisible) => !isVisible)
          }
          style={styles.logoWrap}
        >
          <LogoIRSPrincipal width={146} height={48} />
        </Pressable>

        {isPropertyShortcutVisible ? (
          <View style={styles.propertyShortcuts}>
            <Pressable
              onPress={() => router.push("/testing-selected-property" as never)}
              style={styles.propertyShortcutButton}
            >
              <Text style={styles.propertyShortcutButtonText}>
                Abrir propiedad seleccionada
              </Text>
            </Pressable>
            <Pressable
              onPress={() =>
                router.push(`${areaConfig.basePath}/development-list` as never)
              }
              style={styles.propertyShortcutButton}
            >
              <Text style={styles.propertyShortcutButtonText}>
                Abrir nuevo listado
              </Text>
            </Pressable>
            <Pressable 
              onPress={() => {
                router.push('/(users)/userAdviser/lead-tracking')
              }}
              style={styles.propertyShortcutButton}>
              <Text style={styles.propertyShortcutButtonText}>
                Abrir nueva pantalla de seguimiento de leads
              </Text>
            </Pressable>
            <Pressable
              style={styles.propertyShortcutButton}
              onPress={() => {
              router.push('/(users)/userAdviser/lead-tracking/selecting')
            }}>
              <Text style={styles.propertyShortcutButtonText}>Abrir pantalla de seleccion de lead</Text>
            </Pressable>
            {isCoordinator ? <Pressable
              style={styles.propertyShortcutButton}
              onPress={() => {
              router.push('/userCoordinator/lead-tracking/LeadsUsers')
            }}>
              <Text style={styles.propertyShortcutButtonText}>Abrir usuarios de leads</Text>
            </Pressable> : null}
            
          </View>
        ) : null}
        <View style={styles.topRow}>
          <Text style={styles.roleLabel}>
            {operationMode === "rent"
              ? "Asesor de renta"
              : operationMode === "sale"
                ? "Asesor de venta"
                : operationMode === "both"
                  ? "Asesor Mixto"
                  : null}
          </Text>
          <View style={styles.datePill}>
            <Text style={styles.dateText}>{formatCurrentDashboardDate()}</Text>
          </View>
        </View>

        <ProfileHeader
          advisorInitials={advisorInitials}
          advisorName={advisorName}
          profileAvatarUri={profileAvatarUri}
          areaConfig={areaConfig}
          styles={styles}
        />

        <HeroCardsSection
          operationMode={operationMode}
          area={area}
          rentSummary={{ propertyCount: counts?.rent ?? null }}
          saleSummary={{ propertyCount: counts?.sale ?? null }}
          developmentSummary={{ propertyCount: developmentCount ?? null}}
          onOpenRent={() => openPropertiesCatalog("rent")}
          onOpenSale={() => openPropertiesCatalog("sale")}
          onOpenDevelopment={() => openPropertiesCatalog("developments")}
          heroColors={heroColors}
          styles={styles}
        />

        {countsError && (
          <View accessibilityRole="alert">
            <Text>{countsError}</Text>
            <Pressable accessibilityRole="button" onPress={retryCounts}>
              <Text>Reintentar conteo</Text>
            </Pressable>
          </View>
        )}

        <AppointmentsSection
          visibleCalendarAppointments={visibleCalendarAppointments}
          isCalendarLoading={isCalendarLoading}
          calendarMessage={calendarMessage}
          onRefresh={() => loadGoogleCalendarAppointments()}
          onViewCalendar={openCalendarScreen}
          onAddAppointment={handleOpenAppointmentModal}
          styles={styles}
          selectedAppointment={selectedAppointment}
          isAppointmentInformationVisible={isAppointmentInformationVisible}
          isEditionSectionVisible={isEditionSectionVisible}
          selectAppointment={selectAppointment}
          openAppointmentEdition={openAppointmentEdition}
          closeAppointmentEdition={closeAppointmentEdition}
          closeAppointmentInformation={closeAppointmentInformation}
          handleDeleteAppointment={handleDeleteAppointment}
        />
      </ScrollView>
      {selectedAppointment ? (
        <AppointmentUpdateFlow
          appointment={selectedAppointment}
          visible={isEditionSectionVisible}
          onClose={closeAppointmentEdition}
        />
      ) : null}

      {isAppointmentModalVisible ? (
        <AppointmentCreateFlow onClose={handleCloseAppointmentModal} visible />
      ) : null}
    </SafeAreaView>
  );
}

export function AdvisorScreen() {
  return <UserDashboardScreen area="adviser" />;
}
