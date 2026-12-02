"use strict";
const Constant = {

    UserType: {
        GA_ADMIN: "GA Admin",
        DTD_ADMIN: "DTD Admin",
        JKEW_ADMIN: "JKEW Admin",
        APPROVER: "Approver",
        SUPER_ADMIN: "Super Admin"
    },
    BudgetSubmissionType: {
        CLAIM: "CLM",
        REQUEST: "REQ"
    },
    BudgetProcessingAction: {
        SUBMIT: "SUBMIT",
        REJECT: "REJECT",
        APPROVE: "APPROVE"
    },
    BudgetCheckStatus: {
        NOT_FOUND: "RECORD NOT FOUND",
        INSUFFICIENT: "INSUFFICIENT BALANCE",
        SUFFICIENT: "OK",
        UPDATED: "RECORD UPDATED",
        LOCK_ERROR: "BUDGET LOCK ERROR",
        ERROR: "ERROR IN BUDGET CHECKING",
        RELEASE_ERROR: "BUDGET RELEASE ERROR",
        RELEASED: "RELEASED",
        CC_VALIDATION: "COST_CENTER_VALIDATION"
    },
    NumberRange: {
        REQUEST: "NR01",
        CLAIM: "NR02",
        SUBSTITUTION_RULE: "NR04",
        REQUEST_CCC: "NR03"
    },
    DisbursementStatus: {
        TO_BE_DISBURSED: "01",
        BYPASS: "02",
        DISBURSED: "03"
    },

    BudgetUpload: {
        EXCLUDE_FIELDS: [
            "COMMITMENT",
            "ACTUAL",
            "CONSUMED"
        ]
    },
    Admin: {
        Admin_System: "Admin_System",
        DTD_Admin: "DTD_Admin",
        Admin_CC: "Admin_CC",
        CCC_Admin : "CCC_Admin"
    },
    AccessControlledAdmin: {
        Admin_System: "Admin_System",
        Admin_CC: "Admin_CC",
    },
    WorkflowType: {
        "CLAIM": "CLM",
        "REQUEST": "REQ"
    },

    ApproverDetailsTable: {
        "CLAIM": "ZAPPROVER_DETAILS_CLAIMS",
        "REQUEST": "ZAPPROVER_DETAILS_PREAPPROVAL",
        "CLAIM_ID": "CLAIM_ID",
        "PREAPPROVAL_ID": "PREAPPROVAL_ID"
    },
    Entities: {
        "ZEMP_MASTER": "ZEMP_MASTER",
        "ZEMP_DEPENDENT": "ZEMP_DEPENDENT",
        "ZELIGIBILITY_RULE": "ZELIGIBILITY_RULE",
        "ZCLAIM_HEADER": "ZCLAIM_HEADER",
        "ZCLAIM_ITEM": "ZCLAIM_ITEM",
        "ZREQUEST_HEADER": "ZREQUEST_HEADER",
        "ZREQUEST_ITEM": "ZREQUEST_ITEM",
        "ZCLM_TYPE_EXCEPTION_LIST": "ZCLM_TYPE_EXCEPTION_LIST",
        "ZCLAIM_TYPE_ITEM": "ZCLAIM_TYPE_ITEM",
        "ZREQ_ITEM_PART": "ZREQ_ITEM_PART",
        "ZRATE_KM": "ZRATE_KM",
        "ZCONSTANTS": "ZCONSTANTS",
        "ZCOUNTRY": "ZCOUNTRY",
        "ZAPPROVER_DETAILS_CLAIMS" : "ZAPPROVER_DETAILS_CLAIMS",
        "ZAPPROVER_DETAILS_PREAPPROVAL" : "ZAPPROVER_DETAILS_PREAPPROVAL",
        "ZWORKFLOW_RULE": "ZWORKFLOW_RULE",
        "ZEMP_SUBSTITUTION_RULE": "ZSUBSTITUTION_RULES",
        "ZAPPROVER_DETAILS_CLAIMS": "ZAPPROVER_DETAILS_CLAIMS",
        "ZAPPROVER_DETAILS_PREAPPROVAL": "ZAPPROVER_DETAILS_PREAPPROVAL",
        "ZLOG": "ZLOG",
        "ZMED_ENTITLEMENT_BAL": "ECLAIM_VIEW_SRV.ZMED_ENTITLEMENT_BAL",
        "ZSTATE": "ZSTATE",
        "ZPROJECT_HDR": "ZPROJECT_HDR"
    },
    ClaimType: {
        "KURSUS_DLM_NEGARA": "KURSUS_DLM_NEGARA",
        "KURSUS_LUAR_NEGARA": "KURSUS_LUAR_NEGARA",
        "DLM_NEGARA": "DLM_NEGARA",
        "LUAR_NEGARA": "LUAR_NEGARA",
        "PELBAGAI": "PELBAGAI",
        "ELAUN_TUKAR": "ELAUN_TUKAR",
        "ELAUN_PINDAH": "ELAUN_PINDAH",
        "HANDPHONE": "HANDPHONE",
        "I_PAD": "I-PAD",
        "JALUR_LEB": "JALUR_LEB",
        "ISTIADAT": "ISTIADAT",
        "MAHKAMAH": "MAHKAMAH",
        "BEG_BIMBIT": "BEG_BIMBIT",
        "WILAYAH_ASAL": "WILAYAH_ASAL",
        "AKTIVITI_S": "AKTIVITI_S",
        "GALAKAN": "GALAKAN",
        "SEWAPETAK": "SEWAPETAK",
        "KEAHLIANKELAB": "S_K.KELAB",
        "MEDICAL": "MEDICAL",
        "PEDU" : "PEDU",
        "CERAMAH" : "CERAMAH",
        "TRAVEL_INSURANCE": "TRAVEL_INSURANCE",
        "MEDICAL_ADVANCE": "MEDICAL_ADVANCE",
        "CORPO_CRED_CARD": "CORPO_CRED_CARD"
    },
    ClaimTypeItem: {
        "BAGAI": "BAGAI",
        "BYR_YURAN": "BYR_YURAN",
        "CERAMAH": "CERAMAH",
        "DAFTAR_KEN": "DAFTAR_KEN",
        "DARAT": "DARAT",
        "DOBI": "DOBI",
        "E_PENGAKUT": "E_PENGAKUT",
        "EXCESS": "EXCESS",
        "EXT_ENGAGE": "EXT_ENGAGE",
        "FLIGHT_L": "FLIGHT_L",
        "FLIGHT_O": "FLIGHT_O",
        "FLIGHT_WIL": "FLIGHT_WIL",
        "HOTEL_L": "HOTEL_L",
        "HOTEL_O": "HOTEL_O",
        "Jamuan Ringan Program Outreach": "Jamuan Ringan Program Outreach",
        "KATERER": "KATERER",
        "KECERIAAN": "KECERIAAN",
        "KESIHATAN": "KESIHATAN",
        "KILOMETER": "KILOMETER",
        "KM": "KM",
        "LAUT": "LAUT",
        "LEARN": "LEARN",
        "LOD_TUKAR": "LOD_TUKAR",
        "LODG_O": "LODG_O",
        "LODGING_L": "LODGING_L",
        "MAKAN_L": "MAKAN_L",
        "MAKAN_O": "MAKAN_O",
        "MATAWANG": "MATAWANG",
        "MISC": "MISC",
        "MKN_LOAN": "MKN_LOAN",
        "MKN_TUKAR": "MKN_TUKAR",
        "ONLINE_CRT": "ONLINE_CRT",
        "ONLINE_L": "ONLINE_L",
        "PARKING": "PARKING",
        "PELANGGAN": "PELANGGAN",
        "PELBAGAI": "PELBAGAI",
        "PEM_PINDAH": "PEM_PINDAH",
        "PENGHARGAAN": "PENGHARGAAN",
        "PINDAH": "PINDAH",
        "PKN_PANAS": "PKN_PANAS",
        "PUNSIAN_BG": "PUNSIAN_BG",
        "SERV_TAX": "SERV_TAX",
        "SERVICES": "SERVICES",
        "SEWA": "SEWA",
        "SUMPAH": "SUMPAH",
        "TGANTIAN": "T.GANTIAN",
        "TAKLIMAT": "TAKLIMAT",
        "TAMBANG": "TAMBANG",
        "TELEFON": "TELEFON",
        "TIPS": "TIPS",
        "TOLL": "TOLL",
        "VISA": "VISA",
        "YURAN": "YURAN",
        "YURAN_KLJ": "YURAN_KLJ",
        "I_PAD": "I-PAD",
        "TELEFON_B": "TELEFON_B",
        "JALUR_LEB": "JALUR_LEB",
        "ISTIADAT": "ISTIADAT",
        "MAHKAMAH": "MAHKAMAH",
        "BEG_BIMBIT": "BEG_BIMBIT",
        "FLIGHT_WIL": "FLIGHT_WIL",
        "JENAZAH": "JENAZAH",
        "GALAKAN": "GALAKAN",
        "KEMATIAN": "KEMATIAN",
        "SEWAPETAK": "SEWAPETAK",
        "KEAHLIANKELAB": "S_K.KELAB",
        "TRAVEL_INSURANCE": "TRAVEL_INSURANCE",
        "PERSONAL_EXPENSE": "PERSONAL_EXPENSE",
        "MED_ADVANCE": "MED_ADVANCE",
        "INSURANCE": "INSURANCE",
        "CASH_REPAY": "CASH_REPAY",
        "MERCH_RETURN": "MERCH_RETURN",
        "STATMENT_DUE": "STATMENT_DUE",
        "CASH_BACK": "CASH_BACK"
    },
    EntitiesFields: {
        "FLIGHT_CLASS_ID": "FLIGHT_CLASS_ID",
        "TRAVEL_HOURS": "TRAVEL_HOURS",
        "TRAVEL_DAYS_ID": "TRAVEL_DAYS_ID",
        "ELIGIBLE_AMOUNT": "ELIGIBLE_AMOUNT",
        "ROOM_TYPE_ID": "ROOM_TYPE_ID",
        "FARE_TYPE_ID": "FARE_TYPE_ID",
        "ROLE": "ROLE",
        "CLAIMID": "CLAIM_ID",
        "CLAIM_SUB_ID": "CLAIM_SUB_ID",
        "REQUESTID": "REQUEST_ID",
        "REQUEST_SUB_ID": "REQUEST_SUB_ID",
        "EST_AMOUNT": "EST_AMOUNT",
        "CLAIM_STATUS": "STATUS_ID",
        "CLAIM_TYPE_ID": "CLAIM_TYPE_ID",
        "CLAIM_TYPE_ITEM_ID": "CLAIM_TYPE_ITEM_ID",
        "CLAIM_TYPE_ITEM_DESC": "CLAIM_TYPE_ITEM_DESC",
        "EEID": "EEID",
        "EMP_ID": "EMP_ID",
        "ROLE_ID": "ROLE_ID",
        "BILL_DATE": "BILL_DATE",
        "RECEIPT_DATE": "RECEIPT_DATE",
        "JOB_GROUP": "JOB_GROUP",
        "MARITAL_STATUS": "MARITAL_STATUS",
        "EMPLOYEE_TYPE": "EMPLOYEE_TYPE",
        "MARRIAGE_CATEGORY": "MARRIAGE_CATEGORY",
        "PERSONAL_GRADE": "PERSONAL_GRADE",
        "START_DATE": "START_DATE",
        "END_DATE": "END_DATE",
        "MANAGED_CREATEDAT": "createdAt",
        "SUBMISSION_TYPE": "SUBMISSION_TYPE",
        "RELATIONSHIP": "RELATIONSHIP",
        "DEPENDENT_NO": "DEPENDENT_NO",
        "VEHICLE_TYPE_ID": "VEHICLE_TYPE_ID",
        "VEHICLE_TYPE_DESC": "VEHICLE_TYPE_DESC",
        "VEHICLE_TYPE_ID": "VEHICLE_TYPE_ID",
        "RATE_KM_ID": "RATE_KM_ID",
        "RATE": "RATE",
        "REGION_ID": "REGION_ID",
        "STATUS": "STATUS",
        "TRANSPORT_CLASS": "TRANSPORT_CLASS",
        "ID": "ID",
        "VALUE": "VALUE",
        "SUBSIDISED_RATE": "SUBSIDISED_RATE",
        "TOTAL_TRAVELLER": "TOTAL_TRAVELLER",
        "LODGING_CATEGORY": "LODGING_CATEGORY",
        "EST_AMOUNT": "EST_AMOUNT",
        "AMOUNT": "AMOUNT",
        "TRIP_START_DATE": "TRIP_START_DATE",
        "LAST_APPROVED_DATE": "LAST_APPROVED_DATE",
        "LAST_APPROVED_TIME": "LAST_APPROVED_TIME",
        "LAST_PUSH_BACK_DATE": "LAST_PUSH_BACK_DATE",
        "LAST_PUSH_BACK_TIME": "LAST_PUSH_BACK_TIME",
        "REJECT_REASON_DATE": "REJECT_REASON_DATE",
        "REJECT_REASON_TIME": "REJECT_REASON_TIME",
        "PROCESS_TIMESTAMP": "PROCESS_TIMESTAMP",
        "REJECT_REASON_ID": "REJECT_REASON_ID",
        "PUSH_BACK_REASON_ID": "PUSH_BACK_REASON_ID",
        "FUNERAL_TRANSPORTATION": "FUNERAL_TRANSPORTATION",
        "TRANSPORT_PASSING_ID": "TRANSPORT_PASSING_ID",
        "DEPENDENT_TYPE": "DEPENDENT_TYPE",
        "DEPENDENT_TYPE_ID": "DEPENDENT_TYPE_ID",
        "VEHICLE_OWNERSHIP_ID": "VEHICLE_OWNERSHIP_ID",
        "COUNTRY": "COUNTRY",
        "INSURANCE_PACKAGE_ID": "INSURANCE_PACKAGE_ID",
        "DEPENDENT": "DEPENDENT",
        "PHONE_NO": "PHONE_NO",
        "LODGING_CATEGORY": "LODGING_CATEGORY",
        "REQUEST_TYPE_ID": "REQUEST_TYPE_ID",
        "RISK": "RISK",
        "WORKFLOW_TYPE": "WORKFLOW_TYPE",
        "START_DATE": "START_DATE",
        "END_DATE": "END_DATE",
        "RISK_LEVEL": "RISK_LEVEL",
        "THRESHOLD_AMOUNT": "THRESHOLD_AMOUNT",
        "THRESHOLD_VALUE": "THRESHOLD_VALUE",
        "RECEIPT_DAY": "RECEIPT_DAY",
        "RECEIPT_AGE": "RECEIPT_AGE",
        "COST_CENTER": "COST_CENTER",
        "EMPLOYEE_COST_CENTER": "EMPLOYEE_COST_CENTER",
        "CASH_ADVANCE": "CASH_ADVANCE",
        "TRIP_START_DATE": "TRIP_START_DATE",
        "OUTCOME_WORKFLOW_CODE": "OUTCOME_WORKFLOW_CODE",
        "ALTERNATE_COST_CENTER": "ALTERNATE_COST_CENTER",
        "TOTAL_CLAIM_AMOUNT": "TOTAL_CLAIM_AMOUNT",
        "PREAPPROVED_AMOUNT": "PREAPPROVED_AMOUNT",
        "AMOUNT": "AMOUNT",
        "DEP": "DEP",
        "WORKFLOW_CODE": "WORKFLOW_CODE",
        "WORKFLOW_NAME": "WORKFLOW_NAME",
        "WORKFLOW_APPROVAL_LEVELS": "WORKFLOW_APPROVAL_LEVELS",
        "LEVEL": "LEVEL",
        "APPROVER_ID": "APPROVER_ID",
        "SUBSTITUTE_APPROVER_ID": "SUBSTITUTE_APPROVER_ID",
        "RANK": "RANK",
        "EMAIL": "EMAIL",
        "DIRECT_SUPERIOR": "DIRECT_SUPPERIOR",
        "NAME": "NAME",
        "VALID_FROM": "VALID_FROM",
        "VALID_TO": "VALID_TO",
        "USER_ID": "USER_ID",
        "SUBSTITUTE_ID": "SUBSTITUTE_ID",
        "SUBMITTED_DATE": "SUBMITTED_DATE",
        "DEPARTMENT_ID": "DEPARTMENT_ID",
        "EST_AMOUNT": "EST_AMOUNT",
        "GL_ACCOUNT": "GL_ACCOUNT",
        "MATERIAL_CODE": "MATERIAL_CODE",
        "PROJECT_CODE": "PROJECT_CODE",
        "COMMENT" : "COMMENT",
        "FUND_CENTER": "FUND_CENTER",
        "YEAR": "YEAR",
        "INTERNAL_ORDER": "INTERNAL_ORDER",
        "COMMITMENT_ITEM": "COMMITMENT_ITEM",
        "MATERIAL_GROUP": "MATERIAL_GROUP",
        "BUDGET_OWNER_ID": "BUDGET_OWNER_ID",
        "STATUS_ID": "STATUS_ID",
        "REASON_ID": "REASON_ID",
        "REASON_DESC": "REASON_DESC",
        "DIVISION": "DIVISION",
        "LOCATION_TYPE": "LOCATION_TYPE",
        "DEPENDENT_TYPE" : "DEPENDENT_TYPE",
        "DEPENDENT_TYPE_ID" : "DEPENDENT_TYPE_ID",
        "INSURANCE_PACKAGE_ID" : "INSURANCE_PACKAGE_ID",
        "VEHICLE_OWNERSHIP_ID" : "VEHICLE_OWNERSHIP_ID",
        "COUNTRY" : "COUNTRY",
        "TO_STATE_ID" : "TO_STATE_ID",
        "STATE_OF_ORIGIN" : "STATE_OF_ORIGIN",
        "CONDITION" : "CONDITION",
        "DURATION" : "DURATION",
        "PROJECT_CODE" : "PROJECT_CODE",
        "PROJECT_CLAIM" : "PROJECT_CLAIM",
        "CASH_ADVANCE_AMOUNT" : "CASH_ADVANCE_AMOUNT",
        "CASH_REPAYMENT" : "CASH_REPAYMENT",
        "MEDICAL_INSURANCE_ENTITLEMENT" : "MEDICAL_INSURANCE_ENTITLEMENT",
        "POLICY_START_DATE" : "POLICY_START_DATE",
        "DEPENDENT_NATIONAL_ID" : "DEPENDENT_NATIONAL_ID",
        "POLICY_YEAR": "POLICY_YEAR",
        "BALANCE": "BALANCE",
        "ENTITLEMENT_YEAR": "ENTITLEMENT_YEAR",
        "STATE_OF_ORIGIN_ID": "STATE_OF_ORIGIN_ID",
        "PROJECT_OWNER_POSITION_ID": "PROJECT_OWNER_POSITION_ID",
        "PROJECT_OWNER_EEID": "PROJECT_OWNER_EEID",
        "PROJECT_OWNER_NAME": "PROJECT_OWNER_NAME",
        "PROJECT_OWNER_EMAIL": "PROJECT_OWNER_EMAIL",
        "PROJECT_CODE_IO": "PROJECT_CODE_IO",
        "IO_WBS_IND": "IO_WBS_IND",
        "UNIT_SECTION": "UNIT_SECTION",
        "EARMARKED_FUNDS_DOC_ID": "EARMARKED_FUNDS_DOC_ID",
        "EARMARKED_FUNDS_DOC_YEAR": "EARMARKED_FUNDS_DOC_YEAR",
        "EARMARKED_FUNDS_DOC_COMP_CODE": "EARMARKED_FUNDS_DOC_COMP_CODE",
        "EARMARKED_FUNDS_DOC_ITEM_ID": "EARMARKED_FUNDS_DOC_ITEM_ID",
        "GL_CODE": "GL_CODE",
        "SERVICE_TAX": "SERVICE_TAX",
        "CTS_APPROVER_POSITION_ID": "CTS_APPROVER_POSITION_ID",
        "CTS_APPROVER_EEID": "CTS_APPROVER_EEID",
        "CTS_APPROVER_NAME": "CTS_APPROVER_NAME",
        "CTS_APPROVER_EMAIL": "CTS_APPROVER_EMAIL",
        "POS": "POS"
    },
    Wildcard: {
        "All": "*",
        "LIKE_PATTERN": "%",
        "DASH": "-",
        "ZERO": "0",
        "NA": "NA"
    },
    Role: {
        "CEO": "CEO",
        "CEO_FI": "CEO_FI",
        "HOD": "HOD",
        "HOD_JKEW": "HOD_JKEW",
        "BUDGET": "Budget",
        "CASH_FI": "CASH_FI",
        "FI_SETTLEMENT_A": "FI_SETTLEMENT_A",
        "FI_SETTLEMENT_B": "FI_SETTLEMENT_B",
        "MED_REVIEWER": "MED_REVIEWER",
        "MED_APPROVER": "MED_APPROVER",
        "AUTO": "AUTO",
        "ELAUN_PINDAH_VERIFIER" : "ELAUN_PINDAH_VERIFIER",
        "WILAYAH_ASAL_VERIFIER" : "WILAYAH_ASAL_VERIFIER",
        "PROJECT_OWNER" : "PROJECT_OWNER",
        "CCC_APPROVER1" : "CCC_APPROVER1",
        "CCC_APPROVER2" : "CCC_APPROVER2",
        "RD": "RD",
        "CXO": "CXO",
        "HOS": "HOS",
        "HOB": "HOB"
    },
    Status: {
        DRAFT : "STAT01", 
        PENDING_APPROVAL: "STAT02",
        PUSH_BACK: "STAT03",
        REJECTED: "STAT04",
        APPROVED : "STAT05",
        COMPLETED_DISBURSEMENT: "STAT06",
        CANCELLED: "STAT07",
        MIGRATED_DATA: "STAT08"
    },
    ClaimTypeItemStatus: {
        ACTIVE: "ACTIVE"
    },
    ReminderScenario: {
        NO_CASH_ADVANCE: "1",
        WITH_CASH_ADVANCE: "2",
        MEDICAL_ADVANCE: "3"
    },
    RequestType: {
        Travel : "RT0001", 
        Reimbursement : "RT0004",
        CORP_CC : "RT0007",
        Medical : "RT0005"
    },
    ReminderMilestone: {
        AgingMilestone: { 1: '1', 30: '30', 60: '60', 85: '85' }
    },
    PeriodUnit: {
        "MONTH": "Month",
        "YEAR": "Year",
        "SERVICE": "Service"
    },
    ComparisonOperators:{
        "LesserEquals": "<=",
        "GreaterEquals": ">=",
        "Equals": "=",
        "NotEquals": "!=",
        "Like": "like",
        "GreaterThan": ">",
    },
    WhereCondition: {
        "AND": "AND",
        "IN": "IN",
        "DESC": "DESC",
        "ASC": "ASC"
    },

    RelationshipType: {
        SPOUSE: "01",
        CHILD: "02",
        ADDITIONAL_SPOUSE: "07"
    },

    MeterCubeId: {
        EMPLOYEE: "01",
        SINGLE: "02",
        SPOUSE: "03",
        CHILD_GE_3: "04",
        CHILD_LT_3: "05",
        MARRIED: "06",
        ADDITIONAL_SPOUSE: "07"
    },

    MaritalStatus: {
        WIDOWED: "W",
        SINGLE: "S",
        MARRIED: "M",
        SEPARATED: "E",
        DIVORCED: "D"
    },

    Relationship: {
        SPOUSE : "01",
        CHILD: "02",
        FATHER: "03",
        MOTHER: "04",
        SIBLING: "05",
        RELATIVES: "06",
        ADDITIONAL_SPOUSE: "07"
    },

    MarriageCategory: {
        SINGLE : "01",
        MARRIED_NO_CHILDREN: "02",
        MARRIED_1_TO_3_CHILDREN: "03",
        MARRIED_4_OR_MORE_CHILDREN: "04"
    },

    UnlimitedAmount: -1,

    FareType: {
        "BUS": "01",
        "EHAILING": "02",
        "FERRY": "03",
        "FLIGHT": "04",
        "TRAIN": "05",
        "TAXI": "06"
    },

    ConfigStatus: {
        "ACTIVE": "ACTIVE"
    },
    Indicator: {
        Spouse_Child: "IND1"
    },
    PositionEventId: {
        TRANSFER_WITHIN_BRANCH: "ZA01",
        TRANSFER_INTER_BRANCH: "ZA02",
        TRANSFER_WITHIN_DEPARTMENT: "ZA03",
        TRANSFER_INTER_DIVISION: "ZA04",
        TRANSFER_INTER_DEPARTMENT: "ZA05",
        TRANSFER_DEPARTMENT_TO_BRANCH: "ZA06",
        TRANSFER_BRANCH_TO_DEPARTMENT: "ZA07",
        PROMOTION_WITH_PROBATION: "Z801",
        PROMOTION_WITHOUT_PROBATION: "Z802"
    },
    ConstantId: {
        ELAUN_TUKAR_ELIGIBLE_AFTER_DAY_NUMBER: "ELAUN_TUKAR_ELIGIBLE_AFTER_DAY_NUMBER",
        PROD_CENTRA_LINK: "PROD_CENTRA_LINK",
        EXCEPTION_COUNTRY_TRAVEL_INSURANCE: "EXCEPTION_COUNTRY_TRAVEL_INSURANCE",
        EXCEPTION_HP_FREQUENCY_JOB_GRADE: "EXCEPTION_HP_FREQUENCY_JOB_GRADE",
        EXCEPTION_HP_FREQUENCY: "EXCEPTION_HP_FREQUENCY",
        DEFAULT_EDU_ELIGIBLE_YEAR: "DEFAULT_EDU_ELIGIBLE_YEAR",
        DEFAULT_EDU_ENTITLEMENT_AMOUNT: "DEFAULT_EDU_ENTITLEMENT_AMOUNT",
        CCC_MAKER: "CCC_MAKER",
        IFAMS_ERROR_EMAIL: "IFAMS_ERROR_EMAIL"
    },
    ElaunTukarStatus: {
        ALLOWED_CREATION: "01",
        ALLOWED_FAMILY_NOW_ONLY: "02",
        ON_GOING: "03",
        NOT_ALLOWED: "04"
    },
    TravelAloneOrWithFamily: {
        ALONE: "1",
        WITH_FAMILY: "2",
        ALONE_DESC: "Alone",
        WITH_FAMILY_DESC: "With Family"
    },
    TravelWithFamilyNowOrLater: {
        NOW: "1",
        LATER: "2",
        LATER_DESC: "Travel with Family on Later Date"
    },
    MarriageCategory: {
        SINGLE: "01",
        MARRIED_NO_CHILDREN: "02",
        MARRIED_1_TO_3_CHILDREN: "03",
        MARRIED_4_OR_MORE_CHILDREN: "04"
    },
    ApproverActions: {
        APPROVE     : "APPROVE",
        REJECT      : "REJECT",
        PUSHBACK    : "PUSHBACK",
        SUBMIT      : "SUBMIT"
    },
    RiskLevels: {
        HIGH    : "H",
        LOW     : "L"
    },
    Operator: {
        NOTEQUAL            : "NE",
        EQUAL               : "EQ",
        GREATERTHAN         : "GT",
        GREATERTHANOREQUAL  : "GE",
        LESSTHAN            : "LT",
        LESSTHANOREQUAL     : "LE"
    },
    ApprovalEmailAction: {
        "ACTION_NOTIFY" : "NOTIFY",
        "ACTION_APPROVE": "APPROVE",
        "ACTION_REJECT": "REJECT",
        "ACTION_PUSHBACK": "SEND BACK",
        "ACTION_APPROVED_TRANSFER": "APPROVED TRANSFER",
        "ACTION_NOTIFY_CARDHOLDER" : "NOTIFY CARDHOLDER"
    },
    WorkflowArea: {
        "WORKFLOW_GENERAL"          : "WORKFLOW_GENERAL",
        "WORKFLOW_DETERMINATION"    : "WORKFLOW_DETERMINATION",
        "APPROVER_DETERMINATION"    : "APPROVER_DETERMINATION",
        "WORKFLOW_TABLE_SAVING"     : "WORKFLOW_TABLE_SAVING",
        "WORKFLOW_NOTIFICATION"     : "WORKFLOW_NOTIFICATION",
        "WORKFLOW_ACTION"           : "WORKFLOW_ACTION",
        "BUDGET_CHECKING"           : "BUDGET_CHECKING",
        "BUDGET_ACTUALIZATION"      : "BUDGET_ACTUALIZATION",
        "ELIGIBILITY_CHECKING"      : "ELIGIBILITY_CHECKING",
        "WORKFLOW"                  : "WORKFLOW"
    },
    LocationType: {
        HQ: "HQ",
        BRANCH: "BRANCH"
    },
    VehicleOwnership : {
        OWN: "01",
        OFFICE_VEHICLE: "02"
    },
    PeduResult: {
        EXCEEDED: "EXCEEDED",
        NOT_EXCEEDED: "NOT_EXCEEDED"
    },
    SpecialMultipleConstantApproverList: {
        "MED_REVIEWER": "MED_REVIEWER",
        "MED_APPROVER": "MED_APPROVER",
        "WILAYAH_ASAL_VERIFIER" : "WILAYAH_ASAL_VERIFIER", 
        "ELAUN_PINDAH_VERIFIER": "ELAUN_PINDAH_VERIFIER",
        "CCC_APPROVER1": "CCC_APPROVER1",
        "CCC_APPROVER2": "CCC_APPROVER2"
    },
    StatusCode: {
        SUCCESS: "200",
        ERROR: "500",
        NOT_FOUND: '404'
    },
    MessageType: {
        ERROR: "E",
        WORKFLOW: "A",
        WARNING: "W"
    },
    EmailStatus: {
        REJECTED: "rejected"
    },
    EmailType: {
        CLAIM: "CLAIM",
        PREAPPROVAL: "PREAPPROVAL"
    },
    UIAction: {
        APPROVE     : "approved",
        REJECT      : "rejected",
        PUSHBACK    : "pushed back"
    },
    StatementDueInfo: {
        GL_CODE: "214229",
        MATERIAL_CODE: "NA"
    },
    BankingConstantIds: [
        'EPF_BANK_ACCT_NUMBER',
        'HSBC_VENDOR_ID',
        'HSBC_BANK_ACCT_NUMBER',
        'HSBC_BIC_CODE',
        'HSBC_VENDOR_NAME',
        'ID_TYPE',
        'REGISTRATION_NO',
        'PAYMENT_METHOD'
    ],
    "CashAdvanceInfo": {
        "COST_CENTER": "100000000",
        "GL_ACCOUNT": "214005"
    },
    IFAMS_API_PATH: {
        EARMARKEDFUNDS: '/sap/opu/odata4/sap/api_earmarkedfundsdocument/srvd_a2x/sap/earmarkedfundsdocument/0001/EarmarkedFundsDocument',
        BUDGET_SF: "/sap/opu/odata/sap/ZFFM_GW_BUDGET_SF_SRV/ZCDS_FFM_C_BudMvmtSFSet" + "?$filter=FiscalYear eq '{YEAR}'",
        RELEASE_EARMARKEDFUNDS: "/sap/opu/odata4/sap/api_earmarkedfundsdocument/srvd_a2x/sap/earmarkedfundsdocument/0001/EarmarkedFundsDocumentItem(" +
            "EarmarkedFundsDocument='{DOC_NO}'," +
            "EarmarkedFundsDocumentItem='{ITEM_NO}'" + ")"
    },
    EarmarkedFundPosting_DocHeader: {
        CompanyCode: '1000',
        TransactionCurrency: 'MYR',
        CompanyCodeCurrency: 'MYR',
        EarmarkedFundsDocumentCategory: '30',
        EarmarkedFundsIsCompleted: false
    },
    EarmarkedFundPosting_Item: {
        CompanyCode: '1000',
        TransactionCurrency: 'MYR',
        CompanyCodeCurrency: 'MYR',
    },
    API_REQUEST_METHOD: {
        GET: 'GET',
        POST: 'POST',
        PATCH: 'PATCH'
    },
    BudgetLog: {
        PROGRAM: {
            RELEASE: "RELEASE_BUDGET",
            SUBMISSION_LOCK: "SUBMISSION_BUDGET_LOCK",
            EMAIL_NOTIFICATION: "EMAIL_NOTIFICATION"
        },
        MESSAGE_TYPE: "B"
    },
    RollUp_CostCenter: {
        DEPARTMENT_COSTCENTER: "DEPARTMENT_CC",
        BRANCH_COSTCENTER: "BRANCH_CC"
    },
    RollUp_Level: {
        EMP: "EMP",
        BRANCH: "BRANCH",
        DEPARTMENT: "DEPARTMENT"
    },
    BudgetReport: {
        DEFAULT_CURRENCY: "MYR",
        // ZBUDGET column → IFAMS field name (17 fields from IFAMS)
        FIELD_MAP: {
            // Key fields
            YEAR: "FiscalYear",
            INTERNAL_ORDER: "Io",
            COMMITMENT_ITEM: "CommitmentItem",
            FUND_CENTER: "FundCenter",
            MATERIAL_GROUP: "MaterialGroup",

            // Budget amounts
            ORIGINAL_BUDGET: "OriginalBudget",
            VIREMENT_IN: "VirementIn",
            VIREMENT_OUT: "VirementOut",
            SUPPLEMENT: "Supplements",
            RETURN: "Returns",
            CURRENT_BUDGET: "CurrentBudget",
            COMMITMENT: "Commitments",
            ACTUAL: "Actuals",
            CONSUMED: "ConsumedBudget",
            BUDGET_BALANCE: "BudgetBalance",
            WBS_CODE: "WbsCode",
            CURRENCY: "Currency"
        }
    },
    ProjectCodeIndicator: {
        WBS: "WBS",
        IO: "IO"
    },
    SF_API_PATH: {
        FLEXI_POSTING_CONFIG: '/cust_eClaim_Flexi_Posting_Config',
        UNIT_BRANCH: "/cust_Unit_Branch" + "?$filter=externalCode eq '{BRANCH_CODE}'",
        DEPARTMENT: "/FODivision" + "?$filter=externalCode eq '{DEPARTMENT}'"
    },
    ProjectStatus: {
        ACTIVE: 'ACTIVE'
    },
    IFAMSBudgetErrorCode: {
        REQUEST_ERROR: 'IFAMS_REQUEST_ERROR',
        CONNECTION_ERROR: 'CONNECTION_ERROR'
    },
    IFAMSEmailAction: {
        CONNECTION_ERROR: 'CONNECTION_ERROR'
    },
    EarmarkedFundsDocumentType: {
        NON_PROJECT: '11',
        PROJECT: 'Z2'
    },
    EarmarkedFundsProjectField: {
        IO: "InternalOrder",
        WBS: "WBSElementExternalID"
    }
};

module.exports = { Constant };