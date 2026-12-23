import { fontScale as appFontScale, textSize, platformLineHeight } from '@/theme/typography'
import { StyleSheet } from 'react-native'
import { styles as appointmentStyles } from '@/modules/users/main/components/styles/appointmentCreateModal.style'

export const styles = StyleSheet.create({
  createModalContainer: {
    height: '88%',
  },
  createModalContent: {
    flex: 1,
    minHeight: 0,
  },
  formSections: {
    gap: 8,
  },
  optionalToggle: {
    ...appointmentStyles.appointmentPickerButton,
    marginTop: 12,
    gap: 12,
  },
  optionalTitle: {
    ...appointmentStyles.appointmentPickerTitle,
    fontWeight: '700',
  },
  optionalHint: {
    ...appointmentStyles.appointmentPickerMeta,
    marginTop: 3,
  },
  optionalFields: {
    gap: 12,
    paddingVertical: 8,
  },
  clearOptionalButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
  },
  clearOptionalText: {
    color: '#3d5a40',
    fontSize: textSize.bodySmall,
    fontWeight: '600',
  },
  operationRow: {
    ...appointmentStyles.appointmentModeRow,
  },
  formScroll: {
    flex: 1,
  },
  footerButtons: {
    ...appointmentStyles.calendarButtonsSection,
  },
  cancelLeadButton: {
    ...appointmentStyles.calendarCloseTab,
  },
  cancelLeadButtonText: {
    ...appointmentStyles.calendarExitButtonText,
  },
  choiceRow: {
    flexDirection: 'row',
    gap: 12,
  },
  choiceField: {
    flex: 1,
    minWidth: 0,
  },
  choiceButton: {
    ...appointmentStyles.appointmentPickerButton,
  },
  choiceValue: {
    ...appointmentStyles.appointmentPickerTitle,
    flex: 1,
  },
  propertyPickerCopy: {
    ...appointmentStyles.appointmentPickerCopy,
  },
  propertySelectionTitle: {
    ...appointmentStyles.appointmentPickerTitle,
  },
  propertyPickerMeta: {
    ...appointmentStyles.appointmentPickerMeta,
  },
  choiceOptions: {
    gap: 8,
  },
  choiceOption: {
    ...appointmentStyles.appointmentPickerButton,
  },
  emptyState: {
    minHeight: 120,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e3e0e0',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 8,
  },
  emptyStateText: {
    color: '#837f7c',
    fontSize: textSize.bodySmall,
    lineHeight: platformLineHeight(18),
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 18, 16, 0.46)',
    justifyContent: 'flex-end',
  },
  modalKeyboardAvoidingView: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  createLeadModal: {
    maxHeight: '86%',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    backgroundColor: '#fcfaf8',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 14,
    marginBottom: 14,
  },
  modalTitle: {
    color: '#264721',
    fontSize: textSize.heading,
    lineHeight: platformLineHeight(27),
    fontWeight: '700',
  },
  modalSubtitle: {
    marginTop: 3,
    color: '#837f7c',
    fontSize: textSize.caption,
    lineHeight: platformLineHeight(16),
    fontWeight: '500',
  },
  modalCloseButton: {
    minHeight: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#d4ccc3',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  modalCloseText: {
    color: '#0f362b',
    fontSize: textSize.caption,
    lineHeight: platformLineHeight(15),
    fontWeight: '700',
  },
  formField: {
  },
  formLabel: {
    ...appointmentStyles.informationText,
    marginBottom: 5,
  },
  formInput: {
    ...appointmentStyles.calendarTestInput,
  },
  dateSelectButton: {
    ...appointmentStyles.appointmentPickerButton,
    gap: 9,
  },
  dateSelectText: {
    ...appointmentStyles.appointmentPickerTitle,
  },
  dateSelectPlaceholder: {
    color: '#8d8d8d',
    fontWeight: '400',
  },
  formOptionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  formOptionButton: {
    flexBasis: '30%',
    flexGrow: 1,
    minWidth: 0,
    minHeight: 39,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d4ccc3',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  formOptionButtonActive: {
    borderColor: '#54bda2',
    backgroundColor: '#0d3329',
  },
  formOptionText: {
    color: '#3d3b3b',
    fontSize: textSize.bodySmall,
    lineHeight: platformLineHeight(16),
    fontWeight: '700',
  },
  formOptionTextActive: {
    color: '#ffffff',
  },
  propertySelectButton: {
    minHeight: 54,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d4ccc3',
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  propertySelectCopy: {
    flex: 1,
    minWidth: 0,
  },
  propertySelectTitle: {
    color: '#19191f',
    fontSize: textSize.body,
    lineHeight: platformLineHeight(18),
    fontWeight: '700',
  },
  propertySelectMeta: {
    marginTop: 2,
    color: '#837f7c',
    fontSize: textSize.caption,
    lineHeight: platformLineHeight(15),
    fontWeight: '500',
  },
  propertySearchRow: {
    height: 39,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#d4ccc3',
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 11,
    marginBottom: 12,
  },
  propertySearchInput: {
    flex: 1,
    minWidth: 0,
    color: '#19191f',
    fontSize: textSize.body,
    padding: 0,
  },
  propertyPickerList: {
    gap: 10,
    paddingBottom: 4,
  },
  propertyPickerCard: {
    minHeight: 96,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e3e0e0',
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 9,
  },
  propertyPickerCardSelected: {
    borderColor: '#0f362b',
    backgroundColor: '#f3f7ef',
  },
  propertyPickerImage: {
    width: 74,
    height: 74,
    borderRadius: 11,
    backgroundColor: '#edf1e0',
  },
  propertyPickerImagePlaceholder: {
    width: 74,
    height: 74,
    borderRadius: 11,
    backgroundColor: '#edf1e0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  propertyPickerImageText: {
    color: '#264721',
    fontSize: appFontScale[28],
    lineHeight: platformLineHeight(34),
    fontWeight: '800',
  },
  propertyPickerBody: {
    flex: 1,
    minWidth: 0,
  },
  propertyPickerTitle: {
    color: '#000000',
    fontSize: textSize.bodyLarge,
    lineHeight: platformLineHeight(19),
    fontWeight: '800',
  },
  propertyPickerAddress: {
    marginTop: 3,
    color: '#af8c49',
    fontSize: textSize.caption,
    lineHeight: platformLineHeight(15),
    fontWeight: '700',
  },
  propertyPickerMetaRow: {
    marginTop: 8,
    gap: 3,
  },
  propertyPickerPrice: {
    color: '#0f362b',
    fontSize: textSize.caption,
    lineHeight: platformLineHeight(15),
    fontWeight: '800',
  },
  propertyPickerPill: {
    minWidth: 56,
    minHeight: 25,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#d4ccc3',
    backgroundColor: '#fcfaf8',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  propertyPickerPillSelected: {
    borderColor: '#0f362b',
    backgroundColor: '#0f362b',
  },
  propertyPickerPillText: {
    color: '#0f362b',
    fontSize: textSize.label,
    lineHeight: platformLineHeight(14),
    fontWeight: '800',
  },
  propertyPickerPillTextSelected: {
    color: '#ffffff',
  },
  modalErrorText: {
    marginTop: 2,
    marginBottom: 10,
    color: '#ba544a',
    fontSize: textSize.caption,
    lineHeight: platformLineHeight(16),
    fontWeight: '600',
  },
  createLeadButton: {
    ...appointmentStyles.calendarTestCreateButton,
  },
  createLeadButtonDisabled: {
    backgroundColor: '#8d8783',
  },
  createLeadButtonText: {
    ...appointmentStyles.calendarCreateButtonText,
  },
  
})
