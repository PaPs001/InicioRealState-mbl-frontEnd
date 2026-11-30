import { BackButton } from "@/assets";
import { StyleSheet } from "react-native";
import { generalColors } from "@/theme";
export const styles = StyleSheet.create({
    downloadPanel: { backgroundColor: "#fff", padding: 12, gap: 10 },
    selectionTitle: { color: generalColors.greenTitle, fontSize: 15, fontWeight: "600" },
    downloadActions: { flexDirection: "row", gap: 10 },
    cancelButton: { padding: 12, borderWidth: 1, borderColor: generalColors.greenTitle, borderRadius: 10 },
    cancelButtonText: { color: generalColors.greenTitle, fontWeight: "600" },
    downloadButton: { flex: 1, flexDirection: "row", gap: 8, justifyContent: "center", alignItems: "center", padding: 12, borderRadius: 10, backgroundColor: generalColors.greenTitle },
    downloadButtonText: { color: "#fff", fontWeight: "600" },
    disabledButton: { opacity: 0.6 },
    downloadStatus: { maxHeight: 180 },
    selectionOverlay: { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, borderWidth: 3, borderColor: "transparent", backgroundColor: "#00000020", padding: 8, alignItems: "flex-end" },
    selectedOverlay: { borderColor: generalColors.greenTitle, backgroundColor: "#356b2d30" },
    selectionBadge: { minWidth: 26, minHeight: 26, paddingHorizontal: 4, borderRadius: 13, backgroundColor: "#fff", borderWidth: 2, borderColor: generalColors.greenTitle, justifyContent: "center", alignItems: "center" },
    selectedBadge: { backgroundColor: generalColors.greenTitle },
    selectionBadgeText: { fontSize: 12, color: "#111", fontWeight: "700" },
    container:{
        flex: 1,
        position: 'relative',
        
    },
    mainImage:{
        width: '100%',
        height: 270,
    },
    buttonsContainer:{
        position: 'absolute',
        top: 35,
        left: 20,
        flexDirection: 'row',
    },
    buttonOverImage:{
        borderRadius: 999,
        backgroundColor: generalColors.white,
        height: 45,
        width: 45,
        alignContent: 'center',
        alignItems: 'center',
        justifyContent: 'center',
    },
    leftButtonsContainer:{
        position: 'absolute',
        top: 35,
        right: 25,
        flexDirection: 'row',
        gap: 9,
    },
    backButton:{
        position: 'absolute',
        top: 35,
        left: 25,
    },
    /// patrones de imagenes 


    threeColumns: {
        flexDirection: 'row',
        gap: 4,
        height: 180,
        paddingBottom: 5
    },
    threeColumnImage: {
        flex: 1,
        height: '100%',
    },
    twoColumns: {
        flexDirection: 'row',
        gap: 4,
        height: 220,
        paddingBottom: 5
    },
    twoColumnImage: {
        flex: 1,
        height: '100%',
    },
    singleImageBlock: {
        height: 240,
    },
    singleImage: {
        width: '100%',
        height: '100%',
    },



    fourColumn:{
        height: 300,
        flexDirection: 'row',
        overflow: 'hidden',
        gap: 5,
        paddingBottom: 5
    },
    leftColumn:{
        flex: 2,
        gap: 5,
        overflow: 'hidden'
    },
    rightColumn:{
        flex: 1,
        overflow: 'hidden', 
        gap: 5
    },
    topLeftImage:{
        flex: 2,
        height: '100%'
    },
    bottomLeftImage:{
        flex: 3,
        width: '100%'
    },
    topRightImage:{
        flex: 1,
        width: '100%'
    },
    bottomRightImage:{
        flex: 1,
        width: '100%'
    },
})
