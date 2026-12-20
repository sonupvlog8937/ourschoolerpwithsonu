import { configureStore } from "@reduxjs/toolkit";
import loginReducer            from "./loginSlice";
import visitorBookReducer      from "./visitorBookSlice";
import admissionEnquiryReducer from "./admissionEnquirySlice";
import phoneCallLogReducer     from "./phoneCallLogSlice";
import postalRecordReducer     from "./postalRecordSlice";
import complaintReducer        from "./complaintSlice";
import setupFrontOfficeReducer from "./setupFrontOfficeSlice";
import studentAdmissionReducer from "./studentAdmissionSlice";
import studentSettingsReducer  from "./studentSettingsSlice";
import studentManagementReducer from "./studentManagementSlice";
import publicSchoolReducer     from "./publicSchoolSlice";
import feeCollectionReducer    from "./feeCollectionSlice";
import feeDiscountReducer      from "./feeDiscountSlice";
import feeCarryForwardReducer  from "./feeCarryForwardSlice";
import feeAssignmentReducer    from "./feeAssignmentSlice";
import inventoryDashboardReducer from "./inventoryDashboardSlice";
import schoolReducer           from "./schoolSlice";
import staffDashboardReducer   from "./staffDashboardSlice";
import accountsDashboardReducer from "./accountsDashboardSlice";
import libraryDashboardReducer from "./libraryDashboardSlice";
import schoolDashboardsReducer from "./schoolDashboardsSlice";
import masterConfigurationReducer from "./masterConfigurationSlice";
import academicModuleReducer from "./academicModuleSlice";
import sectionsReducer from "./sectionSlice";
import communicationReducer from "./communicationSlice";
import campusFeedReducer from "./campusFeedSlice";
import eventReducer from "./eventSlice";
import studentProfileReducer from "./studentProfileSlice";
import studentInfoReducer from "./studentInfoSlice";
import studentFeeReducer from "./studentFeeSlice";
import studentBankReducer from "./studentBankSlice";
import accountReducer from "./accountSlice";
import storeRoomReducer from "./storeRoomSlice";
import inventoryReducer from "./inventorySlice";
import humanResourceReducer from "./humanResourceSlice";
import leaveReducer from "./leaveSlice";
import timetableReducer from "./timetableSlice";
import reportReducer from "./reportSlice";
import reportDownloadReducer from "./reportDownloadSlice";
import campusFeedEngagementReducer from "./campusFeedEngagementSlice";
import studentLeaveReportReducer from "./studentLeaveReportSlice";
import studentLeaveConsumptionReducer from "./studentLeaveConsumptionSlice";
import receiptWiseFeeReportReducer from "./receiptWiseFeeReportSlice";
import feeCollectedReportReducer from "./feeCollectedReportSlice";
import feeDiscountReportReducer from "./feeDiscountReportSlice";
import feeTypeTermWiseReportReducer from "./feeTypeTermWiseReportSlice";
import datewiseFeeCollectedReportReducer from "./datewiseFeeCollectedReportSlice";
import termwiseFeeCollectedReportReducer from "./termwiseFeeCollectedReportSlice";
import feeBalanceReportReducer from "./feeBalanceReportSlice";
import termwiseBalanceReportReducer from "./termwiseBalanceReportSlice";
import feeTypeTermwiseBalanceReportReducer from "./feeTypeTermwiseBalanceReportSlice";
import feeAdjustmentReportReducer from "./feeAdjustmentReportSlice";
import classwiseBalanceSummaryReportReducer from "./classwiseBalanceSummaryReportSlice";
import termWiseFeeReportReducer from "./termWiseFeeReportSlice";
import studentMoreBalanceReportReducer from "./studentMoreBalanceReportSlice";
import feeDueDateReportReducer from "./feeDueDateReportSlice";
import feeRebateReportReducer from "./feeRebateReportSlice";
import deletedFeeReceiptReportReducer from "./deletedFeeReceiptReportSlice";
import sellSummaryReportReducer from "./sellSummaryReportSlice";
import purchaseSummaryReportReducer from "./purchaseSummaryReportSlice";
import inventoryStockReportReducer from "./inventoryStockReportSlice";
import routeStudentReportReducer from "./routeStudentReportSlice";
import transportStoppageFeeReportReducer from "./transportStoppageFeeReportSlice";
import classwiseAttendanceReportReducer from "./classwiseAttendanceReportSlice";
import sectionwiseAttendanceReportReducer from "./sectionwiseAttendanceReportSlice";
import studentAttendanceReportReducer from "./studentAttendanceReportSlice";
import houseWiseStudentReportReducer from "./houseWiseStudentReportSlice";
import attendanceWorkingDaysReportReducer from "./attendanceWorkingDaysReportSlice";
import staffAttendanceReportReducer from "./staffAttendanceReportSlice";
import daywiseStaffAttendanceReportReducer from "./daywiseStaffAttendanceReportSlice";
import staffLeaveReportReducer from "./staffLeaveReportSlice";
import diseReligionReportReducer from "./diseReligionReportSlice";
import diseCategoryReportReducer from "./diseCategoryReportSlice";
import diseGenderReportReducer from "./diseGenderReportSlice";
import hobbyClubReportReducer from "./hobbyClubReportSlice";
import messageReportReducer from "./messageReportSlice";
import totalAdmissionCurrentAcyReportReducer from "./totalAdmissionCurrentAcyReportSlice";
import rbacReducer from "./rbacSlice";
import transportReducer from "./transportSlice";
import hostelReducer from "./hostelSlice";
import libraryResourceReducer from "./libraryResourceSlice";
import onlineClassReducer from "./onlineClassSlice";
import academicContentReducer from "./academicContentSlice";
import importExportReducer from "./importExportSlice";
import accessControlReducer from "./accessControlSlice";
import parentAccountReducer from "./parentAccountSlice";
import myProfileReducer from "./myProfileSlice";
import websiteConfigurationReducer from "./websiteConfigurationSlice";
import behaviourReducer from "./behaviourSlice";
import curriculumPlanningReducer from "./curriculumPlanningSlice";
import examReducer from "./examSlice";
import activityComplaintTypeReducer from "./activityComplaintTypeSlice";
import activityComplaintBookReducer from "./activityComplaintBookSlice";
import activityPostalReducer from "./activityPostalSlice";
import activityVisitorPurposeReducer from "./activityVisitorPurposeSlice";
import activityVisitorsBookReducer from "./activityVisitorsBookSlice";
import activityGatePassReducer from "./activityGatePassSlice";
import activityAdmissionQueryReducer from "./activityAdmissionQuerySlice";
import activitySeatMatrixReducer from "./activitySeatMatrixSlice";
import activityStudentRegistrationReducer from "./activityStudentRegistrationSlice";
import activityStudentIdCardReducer from "./activityStudentIdCardSlice";
import activityAchievementReducer from "./activityAchievementSlice";
import homeworkReducer from "./homeworkSlice";

export default configureStore({
    reducer: {
        login:            loginReducer,
        visitorBook:      visitorBookReducer,
        admissionEnquiry: admissionEnquiryReducer,
        phoneCallLog:     phoneCallLogReducer,
        postalRecord:     postalRecordReducer,
        complaint:        complaintReducer,
        setupFrontOffice: setupFrontOfficeReducer,
        studentAdmission: studentAdmissionReducer,
        studentSettings:  studentSettingsReducer,
        studentManagement: studentManagementReducer,
        publicSchool:     publicSchoolReducer,
        feeCollection:    feeCollectionReducer,
        feeDiscount:      feeDiscountReducer,
        feeCarryForward:  feeCarryForwardReducer,
        feeAssignment:    feeAssignmentReducer,
        inventoryDashboard: inventoryDashboardReducer,
        school:           schoolReducer,
        staffDashboard:   staffDashboardReducer,
        accountsDashboard: accountsDashboardReducer,
        libraryDashboard: libraryDashboardReducer,
        schoolDashboards: schoolDashboardsReducer,
        masterConfiguration: masterConfigurationReducer,
        academicModule: academicModuleReducer,
        sections: sectionsReducer,
        communication: communicationReducer,
        campusFeed: campusFeedReducer,
        events: eventReducer,
        studentProfile: studentProfileReducer,
        studentInfo: studentInfoReducer,
        studentFee: studentFeeReducer,
        studentBank: studentBankReducer,
        account: accountReducer,
        storeRoom: storeRoomReducer,
        inventory: inventoryReducer,
        humanResource: humanResourceReducer,
        leave: leaveReducer,
        timetable: timetableReducer,
        report: reportReducer,
        reportDownload: reportDownloadReducer,
        campusFeedEngagement: campusFeedEngagementReducer,
        studentLeaveReport: studentLeaveReportReducer,
        studentLeaveConsumption: studentLeaveConsumptionReducer,
        receiptWiseFeeReport: receiptWiseFeeReportReducer,
        feeCollectedReport: feeCollectedReportReducer,
        feeDiscountReport: feeDiscountReportReducer,
        feeTypeTermWiseReport: feeTypeTermWiseReportReducer,
        datewiseFeeCollectedReport: datewiseFeeCollectedReportReducer,
        termwiseFeeCollectedReport: termwiseFeeCollectedReportReducer,
        feeBalanceReport: feeBalanceReportReducer,
        termwiseBalanceReport: termwiseBalanceReportReducer,
        feeTypeTermwiseBalanceReport: feeTypeTermwiseBalanceReportReducer,
        feeAdjustmentReport: feeAdjustmentReportReducer,
        classwiseBalanceSummaryReport: classwiseBalanceSummaryReportReducer,
        termWiseFeeReport: termWiseFeeReportReducer,
        studentMoreBalanceReport: studentMoreBalanceReportReducer,
        feeDueDateReport: feeDueDateReportReducer,
        feeRebateReport: feeRebateReportReducer,
        deletedFeeReceiptReport: deletedFeeReceiptReportReducer,
        sellSummaryReport: sellSummaryReportReducer,
        purchaseSummaryReport: purchaseSummaryReportReducer,
        inventoryStockReport: inventoryStockReportReducer,
        routeStudentReport: routeStudentReportReducer,
        transportStoppageFeeReport: transportStoppageFeeReportReducer,
        classwiseAttendanceReport: classwiseAttendanceReportReducer,
        sectionwiseAttendanceReport: sectionwiseAttendanceReportReducer,
        studentAttendanceReport: studentAttendanceReportReducer,
        houseWiseStudentReport: houseWiseStudentReportReducer,
        attendanceWorkingDaysReport: attendanceWorkingDaysReportReducer,
        staffAttendanceReport: staffAttendanceReportReducer,
        daywiseStaffAttendanceReport: daywiseStaffAttendanceReportReducer,
        staffLeaveReport: staffLeaveReportReducer,
        diseReligionReport: diseReligionReportReducer,
        diseCategoryReport: diseCategoryReportReducer,
        diseGenderReport: diseGenderReportReducer,
        hobbyClubReport: hobbyClubReportReducer,
        messageReport: messageReportReducer,
        totalAdmissionCurrentAcyReport: totalAdmissionCurrentAcyReportReducer,
        rbac: rbacReducer,
        transport: transportReducer,
        hostel: hostelReducer,
        libraryResource: libraryResourceReducer,
        onlineClass: onlineClassReducer,
        academicContent: academicContentReducer,
        importExport: importExportReducer,
        accessControl: accessControlReducer,
        parentAccount: parentAccountReducer,
        myProfile: myProfileReducer,
        websiteConfiguration: websiteConfigurationReducer,
        behaviour: behaviourReducer,
        curriculumPlanning: curriculumPlanningReducer,
        exam: examReducer,
        activityComplaintType: activityComplaintTypeReducer,
        activityComplaintBook: activityComplaintBookReducer,
        activityPostal: activityPostalReducer,
        activityVisitorPurpose: activityVisitorPurposeReducer,
        activityVisitorsBook: activityVisitorsBookReducer,
        activityGatePass: activityGatePassReducer,
        activityAdmissionQuery: activityAdmissionQueryReducer,
        activitySeatMatrix: activitySeatMatrixReducer,
        activityStudentRegistration: activityStudentRegistrationReducer,
        activityStudentIdCard: activityStudentIdCardReducer,
        activityAchievement: activityAchievementReducer,
        homework: homeworkReducer,
    }
});