import { View } from "react-native";
import { HeroCards } from "./HeroCards";

type HeroCardsSectionProps = {
  operationMode: string;
  area: "adviser" | "coordinator";
  rentSummary: {
    propertyCount: number | null; /* opportunityAmount: number; */
  };
  saleSummary: {
    propertyCount: number | null; /* opportunityAmount: number; */
  };
  developmentSummary: { propertyCount: number | null };
  onOpenRent: () => void;
  onOpenSale: () => void;
  heroColors: any;
  styles: any;
  onOpenDevelopment: () => void;
};

export function HeroCardsSection({
  operationMode,
  rentSummary,
  saleSummary,
  onOpenRent,
  onOpenSale,
  heroColors,
  styles,
  developmentSummary,
  onOpenDevelopment,
}: HeroCardsSectionProps) {
  const activeHeroColors =
    operationMode === "sale" ? heroColors.sale : heroColors.rent;
  const activeHeroSummary =
    operationMode === "sale"
      ? saleSummary.propertyCount
      : rentSummary.propertyCount;
  /* Legacy: opportunity amount is currently disabled.
  const activeOpportunityAmount =
    operationMode === "sale"
      ? saleSummary.opportunityAmount
      : rentSummary.opportunityAmount;
  */
 const canSeeBoth = operationMode === "sale";
  return (
    <View key={operationMode} style={styles.heroCards}>
      {operationMode === "both" ? (
        <>
          <View style={styles.topHeroCards}>
            <HeroCards
              Summary={rentSummary.propertyCount}
              OnPress={onOpenRent}
              colors={heroColors.rent}
              titleLabel={"RENTAS"}
            />
            <HeroCards
              Summary={saleSummary.propertyCount}
              OnPress={onOpenSale}
              colors={heroColors.sale}
              titleLabel="MERCADO ABIERTO"
            />
          </View>
          <HeroCards
            Summary={developmentSummary.propertyCount}
            OnPress={onOpenDevelopment}
            colors={heroColors.development}
            titleLabel="DESARROLLOS"
          />
        </>
      ) : (
        <>
          <View style={
            canSeeBoth && styles.topHeroCards
          }>
            <HeroCards
              OnPress={operationMode === "sale" ? onOpenSale : onOpenRent}
              Summary={activeHeroSummary}
              colors={activeHeroColors}
              titleLabel={
                operationMode === "sale" ? "MERCADO ABIERTO" : "RENTAS"
              }
            />
            {operationMode === "sale" ? (
              <HeroCards
                Summary={developmentSummary.propertyCount}
                OnPress={onOpenDevelopment}
                colors={heroColors.development}
                titleLabel="DESARROLLOS"
              />
            ) : null}
          </View>
        </>
      )}
      {/*{area === "coordinator" ? (
        <View style={styles.earningsCard}>
          <Text style={styles.earningsLabel}>OPORTUNIDAD DEL MES</Text>
          <View style={styles.earningsValueRow}>
            <Text
              style={styles.earningsValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.72}
            >
              {formatCurrency(activeOpportunityAmount)}
            </Text>
            <Text style={styles.currency}>MXN</Text>
          </View>
          <Text style={styles.earningsCaption}>Comision aprox.</Text>
        </View>
      ) : null}*/}
    </View>
  );
}
