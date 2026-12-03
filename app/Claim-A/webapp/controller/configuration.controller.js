sap.ui.define([
    "sap/m/Button",
    "sap/m/DatePicker",
    "sap/m/Dialog",
    "sap/m/Input",
    "sap/m/Label",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/Select",
    "sap/m/SelectDialog",
    "sap/m/StandardListItem",
    "sap/m/VBox",
    "sap/ui/core/Fragment",
    "sap/ui/core/ListItem",
    "sap/ui/core/library",
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
    "sap/ui/model/json/JSONModel",
    "claima/utils/Constants",
    "claima/utils/ExcelExport",
    "claima/utils/Utility"
], (Button,
    DatePicker,
    Dialog,
    Input,
    Label,
    MessageBox,
    MessageToast,
    Select,
    SelectDialog,
    StandardListItem,
    VBox,
    Fragment,
    ListItem,
    coreLibrary,
    Controller,
    Filter,
    FilterOperator,
    Sorter,
    JSONModel,
    Constants,
    ExcelExport,
    Utility
) => {
    "use strict";

    const { ValueState } = coreLibrary;
    const {
        HEADER_PATH,
        ITEMS_PATH,
        HEADER_TABLE_ID,
        ITEM_TABLE_ID,
        ITEM_SETTINGS_DIALOG_ID,
        HEADER_FILTERS,
        ITEM_FILTERS
    } = Constants.Configuration.ZCLAIM_TYPE_CONFIGURATION;

    return Controller.extend("claima.controller.configuration", {
        /**
         * Caches the "constant" model data, sets up the local "config" (list/object mode) and
         * "view" (selection state) models, and resets to list mode whenever the ZCLAIM_TYPE route is matched.
         */
        onInit() {
            this._oConstant = this.getOwnerComponent().getModel("constant").getData();

            this.getView().setModel(new JSONModel({ mode: "list" }), "config");
            this.getView().setModel(new JSONModel({ hasSelection: false }), "view");

            this.getOwnerComponent().getRouter().getRoute("ZCLAIM_TYPE")
                .attachPatternMatched(this._onListRouteMatched, this);
        },

        /**
         * Navigates to the route named after the pressed card's ID.
         * Employee master, dependent and number range go to their DTD route when FeatureControl
         * has operationHidden === false (if FeatureControl can't be read, a toast is shown and the
         * normal route is used); any ID containing ZBUDGET goes to the ZBUDGET route.
         * @param {sap.ui.base.Event} oEvent Press event of the configuration card
         * @returns {Promise<void>}
         */
        onOpenConfigTable: async function (oEvent) {
            const oConfig = this._oConstant.Configuration;
            const mDtdTables = {
                [oConfig.ZEMP_MASTER]: oConfig.ZEMP_MASTER_DTD,
                [oConfig.ZEMP_DEPENDENT]: oConfig.ZEMP_DEPENDENT_DTD,
                [oConfig.ZNUM_RANGE]: oConfig.ZNUM_RANGE_DTD
            };
            let sNavigation = oEvent.getSource().getId().split("--").pop();

            if (mDtdTables[sNavigation]) {
                try {
                    const oData = await this.getView().getModel().bindContext("/FeatureControl").requestObject();
                    if (oData.operationHidden === false) {
                        sNavigation = mDtdTables[sNavigation];
                    }
                } catch (oError) {
                    MessageToast.show(oError.message || Utility.getText("dialog_claiminput_claimid", []));
                }
            }
            if (sNavigation.includes(oConfig.ZBUDGET)) {
                sNavigation = oConfig.ZBUDGET;
            }
            this.getOwnerComponent().getRouter().navTo(sNavigation);
        },

        /**
         * Switches to object mode and shows the claim type items of the pressed header row.
         * The items fragment is loaded once and re-bound on every navigation.
         * @param {sap.ui.base.Event} oEvent Press event of the header table row
         * @returns {Promise<void>}
         */
        onNavigate: async function (oEvent) {
            const oContext = oEvent.getSource().getBindingContext();

            this.getView().getModel("config").setProperty("/mode", "object");
            this.getView().getModel("view").setProperty("/hasSelection", false);

            if (!this._oItemsFragment) {
                this._oItemsFragment = await Fragment.load({
                    id: this.createId("ClaimItems"),
                    name: "claima.fragment.configtableitem",
                    controller: this
                });
                this._oItemsFragment.setModel(this.getView().getModel());
            }

            const oContainer = this.byId("objectContainer");
            if (oContainer.indexOfItem(this._oItemsFragment) === -1) {
                oContainer.removeAllItems();
                oContainer.addItem(this._oItemsFragment);
            }
            this._oItemsFragment.setBindingContext(oContext);
        },

        /**
         * Resets the page to list mode and removes the items fragment from the object container.
         * @private
         */
        _onListRouteMatched: function () {
            this.getView().getModel("config").setProperty("/mode", "list");
            this.byId("objectContainer")?.removeAllItems();
        },

        /**
         * Tracks whether a row is selected so Edit/Copy/Delete can be enabled.
         * @param {sap.ui.base.Event} oEvent Selection change event of the table
         */
        onSelectionChange: function (oEvent) {
            const bHasSelection = !!oEvent.getSource().getSelectedItem();
            this.getView().getModel("view").setProperty("/hasSelection", bHasSelection);
        },

        /**
         * Opens the dialog for creating a new header or item record.
         * @param {sap.ui.base.Event} oEvent Press event of the header or item Create button
         */
        onCreate: function (oEvent) {
            const oDetails = this._getDetails(oEvent);
            const sListPath = this._getListPath(oDetails.sPath);

            this._openFormDialog(Utility.getText("title_new_object"), Utility.getText("create"), oDetails, "msg_record_created", (oEntry) =>
                this._createEntry(oDetails.oModel.bindList(sListPath), { ...oEntry, IsActiveEntity: true })
            );
        },

        /**
         * Asks for confirmation and deletes all selected rows of the header or item table.
         * @param {sap.ui.base.Event} oEvent Press event of the header or item Delete button
         */
        onDelete: function (oEvent) {
            const oTable = this.byId(this._getTableId(oEvent.getSource().getId()));
            const aContexts = oTable.getSelectedItems().map((oItem) => oItem.getBindingContext());

            if (!aContexts.length) {
                MessageToast.show(Utility.getText("msg_select_at_least_one"));
                return;
            }

            MessageBox.confirm(Utility.getText("msg_zclaim_delete_record"), {
                icon: MessageBox.Icon.WARNING,
                title: Utility.getText("req_b_delete"),
                actions: [MessageBox.Action.DELETE, MessageBox.Action.CANCEL],
                emphasizedAction: MessageBox.Action.DELETE,
                onClose: async (sAction) => {
                    if (sAction !== MessageBox.Action.DELETE) return;

                    try {
                        await Promise.all(aContexts.map((oContext) => oContext.delete()));
                        MessageToast.show(Utility.getText("msg_object_deleted"));
                        oTable.removeSelections(true);
                        this.getView().getModel("view").setProperty("/hasSelection", false);
                    } catch (oError) {
                        MessageBox.error(oError?.message || Utility.getText("msg_delete_fail"));
                    }
                }
            });
        },

        /**
         * Opens a Copy dialog pre-filled with the selected record's values and creates a new record from them.
         * @param {sap.ui.base.Event} oEvent Press event of the header or item Copy button
         */
        onCopy: function (oEvent) {
            const oDetails = this._getDetails(oEvent);
            if (!oDetails) return;
            const sListPath = this._getListPath(oDetails.sPath);

            this._openFormDialog("title_copy_record", "copy", oDetails, "msg_record_created", (oEntry) =>
                this._createEntry(oDetails.oModel.bindList(sListPath), { ...oEntry, IsActiveEntity: true, HasDraftEntity: false })
            );
        },

        /**
         * Opens the edit dialog for the selected record. Non-key changes are patched in place;
         * if a key field changes, the record is recreated and the old one deleted afterwards.
         * @param {sap.ui.base.Event} oEvent Press event of the header or item Edit button
         */
        onEdit: function (oEvent) {
            const oDetails = this._getDetails(oEvent);
            if (!oDetails) return;
            const { oVBox, sPath, oSelected, oModel, oDataType } = oDetails;
            const oContext = oSelected.getBindingContext();
            const oOriginalData = { ...oContext.getObject() };
            const aKeyFields = oDataType.$Key || [];

            this._openFormDialog("title_edit_record", "edit", oDetails, "msg_record_updated", async (oEntry) => {
                const bKeyChanged = aKeyFields.some((sKey) => sKey in oEntry && oEntry[sKey] !== oOriginalData[sKey]);

                if (!bKeyChanged) {
                    await Promise.all(Object.entries(oEntry).map(([sField, vValue]) => oContext.setProperty(sField, vValue)));
                    return;
                }

                // Keys can't be patched: recreate the record and only delete the old one once the create succeeded
                const oNewData = { ...oOriginalData, ...oEntry };
                // Approver details are derived by the backend; never send them
                this._getFieldControls(oVBox).filter((c) => c.data("computed")).forEach((c) => delete oNewData[c.getName()]);

                await this._createEntry(oModel.bindList(this._getListPath(sPath)), oNewData);
                await oContext.delete();
            });
        },

        /**
         * Opens a form dialog. On confirm it validates the inputs and that END_DATE isn't before START_DATE,
         * then runs the submit callback. On success it shows the success toast, refreshes the model and
         * closes; on failure it shows the error and stays open. The dialog is destroyed when closed.
         * @param {string} sTitle Dialog title
         * @param {string} sActionText Text of the confirm button
         * @param {{oVBox: sap.m.VBox, oModel: sap.ui.model.odata.v4.ODataModel, oDataType: object}} oDetails Form details from {@link #_getDetails}
         * @param {string} sSuccessKey i18n key of the success message
         * @param {function(object): Promise<void>} fnSubmit Persists the entered values; a rejection keeps the dialog open
         * @private
         */
        _openFormDialog: function (sTitle, sActionText, oDetails, sSuccessKey, fnSubmit) {
            const { oVBox, oModel, oDataType } = oDetails;

            const oDialog = new Dialog({
                title: Utility.getText(sTitle, []),
                contentWidth: "15%",
                horizontalScrolling: false,
                content: [oVBox],
                beginButton: new Button({
                    text: Utility.getText(sActionText, []),
                    press: async () => {
                        if (!this._validateInputs(oVBox, oDataType)) {
                            MessageToast.show(Utility.getText("msg_required_details",[]));
                            return;
                        }

                        const oEntry = this._readInputs(oVBox);
                        if (oEntry.START_DATE && oEntry.END_DATE && oEntry.END_DATE < oEntry.START_DATE) {
                            MessageToast.show(Utility.getText("endBeforeStart", []));
                            return;
                        }

                        oDialog.setBusy(true);
                        try {
                            await fnSubmit(oEntry);
                            MessageToast.show(Utility.getText(sSuccessKey, []));
                            oModel.refresh();
                            oDialog.close();
                        } catch (oError) {
                            MessageBox.error(oError?.message || Utility.getText("msg_save_fail"));
                        } finally {
                            oDialog.setBusy(false);
                        }
                    }
                }),
                endButton: new Button({
                    text: Utility.getText("cancel"),
                    press: () => oDialog.close()
                }),
                afterClose: () => oDialog.destroy()
            });
            this.getView().addDependent(oDialog);
            oDialog.open();
        },

        /**
         * Creates an entity and waits until the backend has confirmed it.
         * If the create fails, the transient entry is discarded.
         * @param {sap.ui.model.odata.v4.ODataListBinding} oListBinding List binding to create the entity in
         * @param {object} oData Initial entity data
         * @returns {Promise<void>} Rejects with the backend error if the create fails
         * @private
         */
        _createEntry: async function (oListBinding, oData) {
            const oContext = oListBinding.create(oData);
            try {
                await oContext.created();
            } catch (oError) {
                // Discard the failed transient entry so it isn't resent with the next batch
                oContext.delete().catch(() => {});
                throw oError;
            }
        },

        /**
         * Resolves the path to create records in; for items this is the Items navigation of the current header.
         * @param {string} sPath Metadata path from {@link #_getDetails}
         * @returns {string} Binding path for the list
         * @private
         */
        _getListPath: function (sPath) {
            return sPath === ITEMS_PATH ? this._oItemsFragment.getBindingContext().getPath() + "/Items" : sPath;
        },

        /**
         * Returns the ID of the table a toolbar button belongs to.
         * @param {string} sSourceId ID of the pressed button
         * @returns {string} Header table ID if the button ID contains "Header", otherwise the item table ID
         * @private
         */
        _getTableId: function (sSourceId) {
            return sSourceId.includes("Header") ? HEADER_TABLE_ID : ITEM_TABLE_ID;
        },

        /**
         * Returns the input controls of a form, skipping the labels.
         * @param {sap.m.VBox} oVBox Form container
         * @returns {sap.ui.core.Control[]} Input, DatePicker and Select controls
         * @private
         */
        _getFieldControls: function (oVBox) {
            return oVBox.getItems().filter((oControl) => !oControl.isA("sap.m.Label"));
        },

        /**
         * Reads a control's value as it should be sent to the backend.
         * Empty values and the select keys ""/"none" become null; "true"/"false" select keys become booleans.
         * @param {sap.ui.core.Control} oControl Input, DatePicker or Select
         * @returns {string|boolean|null} Normalized value
         * @private
         */
        _getControlValue: function (oControl) {
            if (oControl.isA("sap.m.Select")) {
                const sKey = oControl.getSelectedKey();
                if (sKey === "" || sKey === "none") return null;
                if (sKey === "true") return true;
                if (sKey === "false") return false;
                return sKey;
            }
            const sValue = oControl.getValue();
            return sValue === "" ? null : sValue;
        },

        /**
         * Collects the values of all editable (non-computed) form fields.
         * @param {sap.m.VBox} oVBox Form container
         * @returns {Object<string, string|boolean|null>} Values keyed by field name
         * @private
         */
        _readInputs: function (oVBox) {
            const oEntry = {};
            this._getFieldControls(oVBox)
                .filter((oControl) => !oControl.data("computed"))
                .forEach((oControl) => { oEntry[oControl.getName()] = this._getControlValue(oControl); });
            return oEntry;
        },

        /**
         * Flags empty mandatory fields, keeps unresolved value help lookups in error state
         * and clears the error state of all other fields. Select and computed fields are skipped.
         * @param {sap.m.VBox} oVBox Form container
         * @param {object} oDataType Entity type metadata
         * @returns {boolean} True if all fields are valid
         * @private
         */
        _validateInputs: function (oVBox, oDataType) {
            let bValid = true;

            this._getFieldControls(oVBox).forEach((oControl) => {
                if (oControl.isA("sap.m.Select") || oControl.data("computed")) return;

                const sValue = oControl.getValue();
                const bRequired = oDataType?.[oControl.getName()]?.$Nullable === false;
                const bLookupError = oControl.data("valueList") && oControl.getValueState() === ValueState.Error;

                if (bRequired && !sValue?.trim()) {
                    oControl.setValueState(ValueState.Error);
                    oControl.setValueStateText(Utility.getText("msg_requiredfield"));
                    bValid = false;
                } else if (bLookupError) {
                    bValid = false; // keep the "not found" error from the lookup
                } else {
                    oControl.setValueState(ValueState.None);
                }
            });
            return bValid;
        },

        /**
         * Builds the form for a create/copy/edit dialog from the entity's UI.LineItem annotation:
         * DatePicker for date types, a ZREQUEST_TYPE Select for the REQUEST_TYPE field, a Yes/No Select
         * for booleans, and an Input otherwise (with value help if annotated, read-only if computed).
         * A button ID containing "Create" gives an empty form; otherwise exactly one row must be
         * selected and its values are pre-filled.
         * @param {sap.ui.base.Event} oEvent Press event of a Create/Copy/Edit button
         * @returns {{oVBox: sap.m.VBox, sPath: string, oSelected: sap.m.ListItemBase|null,
         *     oModel: sap.ui.model.odata.v4.ODataModel, oDataType: object}|null}
         *     Form details, or null (after a warning) if not exactly one row is selected
         * @private
         */
        _getDetails: function (oEvent) {
            const sSource = oEvent.getSource().getId();
            const oModel = this.getView().getModel();
            const oMeta = oModel.getMetaModel();
            let sPath;
            let oSelected = null;
            let oData = {};

            if (sSource.includes("Create")) {
                sPath = sSource.includes("Header") ? HEADER_PATH : ITEMS_PATH;
            } else {
                const aSelectedItems = this.byId(this._getTableId(sSource)).getSelectedItems();
                if (aSelectedItems.length !== 1) {
                    MessageBox.warning(Utility.getText("msg_select_one"));
                    return null;
                }
                oSelected = aSelectedItems[0];
                const oContext = oSelected.getBindingContext();
                const sBindingPath = oContext.getBinding().getPath();
                sPath = sBindingPath === "Items" ? ITEMS_PATH : sBindingPath;
                oData = oContext.getObject();
            }

            const sEntityType = oMeta.getObject(sPath).$Type;
            const oDataType = oMeta.getObject(`/${sEntityType}`);
            const aLineItems = oMeta.getObject(`/${sEntityType}/@com.sap.vocabularies.UI.v1.LineItem`);

            const oVBox = new VBox({ width: "70%", fitContainer: true });
            oVBox.addStyleClass("sapUiSmallMarginBeginEnd sapUiSmallMarginTopBottom");

            aLineItems.forEach((oLineItem) => {
                const sField = oLineItem.Value.$Path;
                const sType = oDataType[sField]?.$Type;
                const sPropPath = `${sPath}/${sField}`;
                const bComputed = !!oMeta.getObject(`${sPropPath}@Org.OData.Core.V1.Computed`);
                const oValueList = oMeta.getObject(`${sPropPath}@com.sap.vocabularies.Common.v1.ValueList`);
                let oControl;

                if (sType?.includes("Edm.Date")) {
                    oControl = new DatePicker({
                        name: sField,
                        value: oData[sField] || null,
                        width: "130%",
                        displayFormat: "dd MMM yyyy",
                        valueFormat: "yyyy-MM-dd"
                    });
                } else if (sField === Constants.EntitiesFields.REQUEST_TYPE) {
                    oControl = new Select({
                        name: sField,
                        width: "130%",
                        forceSelection: false,
                        selectedKey: oData[sField] || ""
                    });
                    oControl.bindItems({
                        path: Constants.Entities.ZREQUEST_TYPE,
                        template: new ListItem({ key: "{REQUEST_TYPE_ID}", text: "{REQUEST_TYPE_DESC}" }),
                        templateShareable: false
                    });
                } else if (sType?.includes("Edm.Boolean")) {
                    oControl = new Select({
                        name: sField,
                        width: "130%",
                        selectedKey: oData[sField] === true ? "true" : oData[sField] === false ? "false" : "",
                        items: [
                            new ListItem({ key: "", text: Utility.getText("none") }),
                            new ListItem({ key: "false", text: Utility.getText("no") }),
                            new ListItem({ key: "true", text: Utility.getText("yes") })
                        ]
                    });
                } else {
                    oControl = new Input({
                        name: sField,
                        value: oData[sField]?.toString() || "",
                        width: "130%",
                        editable: !bComputed,
                        showValueHelp: !!oValueList,
                        showSuggestion: !!oValueList,
                        filterSuggests: false
                    });
                    oControl.data("computed", bComputed);

                    if (oValueList) {
                        const oVL = this._parseValueList(oValueList);
                        oControl.data("valueList", oVL);
                        oControl.attachValueHelpRequest(this.onValueListRequest, this);
                        oControl.attachChange(this.onValueListChange, this);
                        oControl.attachSuggest(this.onValueListSuggest, this);
                        oControl.attachSuggestionItemSelected(this.onValueListSuggestionSelected, this);
                        oControl.bindAggregation("suggestionItems", {
                            path: oVL.collection,
                            parameters: { $select: oVL.select.join(",") },
                            filters: [
                                new Filter(oVL.keyProp, FilterOperator.NE, null),
                                new Filter(oVL.keyProp, FilterOperator.NE, "")
                            ],
                            sorter: new Sorter(oVL.keyProp),
                            length: 20,
                            // Loaded on the first keystroke instead of when the dialog opens
                            suspended: true,
                            template: new ListItem({
                                key: `{${oVL.keyProp}}`,
                                text: `{${oVL.keyProp}}`,
                                additionalText: oVL.outs.map((o) => `{${o.remote}}`).join(" · ")
                            }),
                            templateShareable: false
                        });
                    }
                }

                oVBox.addItem(new Label({
                    text: oLineItem.Label,
                    width: "100%",
                    labelFor: oControl,
                    required: !bComputed && oDataType[sField]?.$Nullable === false
                }));
                oVBox.addItem(oControl);
            });

            return { oVBox, sPath, oSelected, oModel, oDataType };
        },

        /**
         * Goes from the object view back to the list (clearing the header table selection),
         * or from the list back to the Dashboard.
         */
        onClickBack: function () {
            const oConfigModel = this.getView().getModel("config");

            // Object page -> back to list
            if (oConfigModel.getProperty("/mode") === "object") {
                oConfigModel.setProperty("/mode", "list");

                // Reset table selection so Edit/Copy/Delete stay in sync
                this.byId(HEADER_TABLE_ID).removeSelections(true);
                this.getView().getModel("view").setProperty("/hasSelection", false);
                return;
            }

            // List page -> Dashboard
            this.getOwnerComponent().getRouter().navTo("Dashboard");
        },

        /**
         * Opens the sort/filter dialog of the header table.
         */
        onOpenViewSettings: function () {
            this.byId("viewSettingsDialog").open();
        },

        /**
         * Opens the sort/filter dialog of the item table.
         */
        onOpenViewItemSettings: function () {
            this.byId("viewSettingsDialogItem").open();
        },

        /**
         * Clears sorting and filtering of the table that belongs to the view settings dialog.
         * @param {sap.ui.base.Event} oEvent Reset event of the view settings dialog
         */
        onResetViewSettings: function (oEvent) {
            const oBinding = this._getSettingsTable(oEvent).oTable.getBinding("items");
            oBinding.sort(null);
            oBinding.filter([], "Application");
        },

        /**
         * Exports the item table in object mode, otherwise the header table, to Excel.
         */
        onExportToExcel: function () {
            const bIsItems = this.getView().getModel("config").getProperty("/mode") === "object";
            const oTable = this.byId(bIsItems ? ITEM_TABLE_ID : HEADER_TABLE_ID);

            if (!oTable?.getBinding("items")) {
                MessageToast.show(Utility.getText("msg_export_no_data"));
                return;
            }
            const EdmType = ExcelExport.EdmType;
            const fnCol = (sLabelKey, sProperty, sType = EdmType.String) =>
                ({ label: Utility.getText(sLabelKey), property: sProperty, type: sType });

            const aColumns = bIsItems ? [
                fnCol("claimtypeitemid", "CLAIM_TYPE_ITEM_ID"),
                fnCol("itemdesc", "CLAIM_TYPE_ITEM_DESC"),
                fnCol("categoryid", "CATEGORY_ID"),
                fnCol("materialcode", "MATERIAL_CODE"),
                fnCol("claim_risk", "RISK"),
                fnCol("claim_subtyp", "SUBMISSION_TYPE"),
                fnCol("claim_grp", "IND_OR_GROUP"),
                fnCol("claim_freq", "FREQUENCY", EdmType.Integer),
                fnCol("claim_period", "PERIOD", EdmType.Integer),
                fnCol("claim_period_unit", "PERIOD_UNIT"),
                fnCol("claim_startdate", "START_DATE", EdmType.Date),
                fnCol("claim_enddate", "END_DATE", EdmType.Date),
                fnCol("claim_status", "STATUS")
            ] : [
                fnCol("claimtypeid", "CLAIM_TYPE_ID"),
                fnCol("claimtypedesc", "CLAIM_TYPE_DESC"),
                fnCol("glacct", "GL_ACCOUNT"),
                fnCol("claimcc", "COST_CENTER"),
                fnCol("req_rtype", "REQUEST_TYPE"),
                fnCol("claim_grp", "IND_OR_GROUP"),
                fnCol("claim_projectclaim", "PROJECT_CLAIM"),
                fnCol("claim_startdate", "START_DATE", EdmType.Date),
                fnCol("claim_enddate", "END_DATE", EdmType.Date),
                fnCol("claim_status", "STATUS")
            ];

            ExcelExport.exportToExcel(oTable, aColumns, bIsItems ? "ClaimTypeItems_Export.xlsx" : "ClaimType_Export.xlsx");
        },

        /**
         * Applies the chosen sorting and the "contains" filters from the view settings dialog.
         * @param {sap.ui.base.Event} oEvent Confirm event of the view settings dialog
         */
        onConfirmViewSettings: function (oEvent) {
            const { oTable, bIsItems } = this._getSettingsTable(oEvent);
            const oBinding = oTable.getBinding("items");
            const oSortItem = oEvent.getParameter("sortItem");

            oBinding.sort(oSortItem ? new Sorter(oSortItem.getKey(), oEvent.getParameter("sortDescending")) : null);

            const aFilters = (bIsItems ? ITEM_FILTERS : HEADER_FILTERS)
                .map(({ id, property }) => ({ property, sValue: this.byId(id)?.getValue() }))
                .filter(({ sValue }) => sValue)
                .map(({ property, sValue }) => new Filter(property, FilterOperator.Contains, sValue));

            oBinding.filter(aFilters, "Application");
        },

        /**
         * Returns the table that belongs to a view settings dialog.
         * @param {sap.ui.base.Event} oEvent Event fired by the view settings dialog
         * @returns {{oTable: sap.m.Table, bIsItems: boolean}} Table and whether it is the item table
         * @private
         */
        _getSettingsTable: function (oEvent) {
            const bIsItems = oEvent.getSource().getId().includes(ITEM_SETTINGS_DIALOG_ID);
            return { oTable: this.byId(bIsItems ? ITEM_TABLE_ID : HEADER_TABLE_ID), bIsItems };
        },

        /* ---------------------------------------------------------------- */
        /* Generic Common.ValueList support (annotation-driven)              */
        /* ---------------------------------------------------------------- */
        /**
         * Converts a Common.ValueList annotation into the settings used by the value help.
         * The key property is taken from the InOut parameter.
         * @param {object} oVL Common.ValueList annotation
         * @returns {{label: string, collection: string, keyProp: string,
         *     outs: Array<{local: string, remote: string}>, select: string[]}}
         *     Dialog title, entity set path, key property, Out parameter mappings and properties to select
         * @private
         */
        _parseValueList: function (oVL) {
            const NS = "com.sap.vocabularies.Common.v1.";
            const aParams = oVL.Parameters || [];
            const oKey = aParams.find((p) => p.$Type === NS + "ValueListParameterInOut");

            return {
                label: oVL.Label,
                collection: "/" + oVL.CollectionPath,
                keyProp: oKey.ValueListProperty,
                outs: aParams
                    .filter((p) => p.$Type === NS + "ValueListParameterOut")
                    .map((p) => ({ local: p.LocalDataProperty.$PropertyPath, remote: p.ValueListProperty })),
                select: aParams.map((p) => p.ValueListProperty)
            };
        },

        /**
         * Opens a searchable value help dialog for an input with a value list, listing entries with
         * a non-empty key sorted by key. Choosing an entry sets the key and fills the mapped Out fields.
         * @param {sap.ui.base.Event} oEvent Value help request event of the input
         */
        onValueListRequest: function (oEvent) {
            const oInput = oEvent.getSource();
            const oVL = oInput.data("valueList");

            const oDialog = new SelectDialog({
                title: oVL.label,
                growing: true,
                growingThreshold: 50,
                search: (e) => this._onValueListSearch(e, oVL),
                liveChange: (e) => this._onValueListSearch(e, oVL),
                confirm: (e) => {
                    const oItem = e.getParameter("selectedItem");
                    if (oItem) {
                        const oRow = oItem.getBindingContext().getObject();
                        oInput.setValue(oRow[oVL.keyProp]);
                        oInput.setValueState(ValueState.None);
                        this._fillOutFields(oInput.getParent(), oVL, oRow);
                    }
                    oDialog.destroy();
                },
                cancel: () => oDialog.destroy()
            });
            this.getView().addDependent(oDialog);

            oDialog.bindAggregation("items", {
                path: oVL.collection,
                parameters: { $select: oVL.select.join(",") },
                filters: [
                    new Filter(oVL.keyProp, FilterOperator.NE, null),
                    new Filter(oVL.keyProp, FilterOperator.NE, "")
                ],
                sorter: new Sorter(oVL.keyProp),
                template: new StandardListItem({
                    title: `{${oVL.keyProp}}`,
                    description: oVL.outs.map((o) => `{${o.remote}}`).join(" · ")
                }),
                templateShareable: false
            });
            oDialog.open("");
        },

        /**
         * Filters the value help list: case-insensitive "contains" across all value list properties.
         * @param {sap.ui.base.Event} oEvent Search or liveChange event of the SelectDialog
         * @param {object} oVL Parsed value list from {@link #_parseValueList}
         * @private
         */
        _onValueListSearch: function (oEvent, oVL) {
            const sValue = (oEvent.getParameter("value") || "").trim();
            oEvent.getSource().getBinding("items").filter(this._getValueListSearchFilters(oVL, sValue));
        },

        /**
         * Builds a case-insensitive "contains" filter across all value list properties.
         * @param {object} oVL Parsed value list from {@link #_parseValueList}
         * @param {string} sValue Search text
         * @returns {sap.ui.model.Filter[]} One OR-filter, or an empty array if there is no search text
         * @private
         */
        _getValueListSearchFilters: function (oVL, sValue) {
            return sValue ? [new Filter({
                filters: oVL.select.map((sPath) => new Filter({
                    path: sPath,
                    operator: FilterOperator.Contains,
                    value1: sValue,
                    caseSensitive: false
                })),
                and: false
            })] : [];
        },

        /**
         * Refreshes the input's suggestion list with value list entries matching the typed text.
         * @param {sap.ui.base.Event} oEvent Suggest event of the input
         */
        onValueListSuggest: function (oEvent) {
            const oInput = oEvent.getSource();
            const sValue = (oEvent.getParameter("suggestValue") || "").trim();
            const oBinding = oInput.getBinding("suggestionItems");

            oBinding.filter(this._getValueListSearchFilters(oInput.data("valueList"), sValue));
            if (oBinding.isSuspended()) {
                oBinding.resume();
            }
        },

        /**
         * Sets the key of the chosen suggestion and fills the mapped Out fields.
         * @param {sap.ui.base.Event} oEvent Suggestion item selected event of the input
         */
        onValueListSuggestionSelected: function (oEvent) {
            const oItem = oEvent.getParameter("selectedItem");
            if (!oItem) return;

            const oInput = oEvent.getSource();
            const oVL = oInput.data("valueList");
            const oRow = oItem.getBindingContext().getObject();
            oInput.setValue(oRow[oVL.keyProp]);
            oInput.setValueState(ValueState.None);
            this._fillOutFields(oInput.getParent(), oVL, oRow);
        },

        /**
         * Clears the mapped Out fields, then looks up the typed-in key in the value list and fills them.
         * Marks the input as an error if no match is found; ignores results for values that changed meanwhile.
         * @param {sap.ui.base.Event} oEvent Change event of the input
         * @returns {Promise<void>}
         */
        onValueListChange: async function (oEvent) {
            const oInput = oEvent.getSource();
            const oVL = oInput.data("valueList");
            const oVBox = oInput.getParent();
            const sValue = (oEvent.getParameter("value") || "").trim();

            oInput.setValueState(ValueState.None);
            this._fillOutFields(oVBox, oVL, null);
            if (!sValue) return;

            try {
                oInput.setBusy(true);
                const oListBinding = this.getView().getModel().bindList(
                    oVL.collection, null, null,
                    [new Filter(oVL.keyProp, FilterOperator.EQ, sValue)],
                    { $select: oVL.select.join(",") }
                );
                const [oCtx] = await oListBinding.requestContexts(0, 1);

                // Skip the result if the value changed during the lookup
                if (oInput.getValue().trim() !== sValue) return;

                if (!oCtx) {
                    oInput.setValueState(ValueState.Error);
                    oInput.setValueStateText(Utility.getText("cts_appr_not_found", [sValue]));
                    return;
                }
                this._fillOutFields(oVBox, oVL, oCtx.getObject());
            } catch (oError) {
                oInput.setValueState(ValueState.Error);
                oInput.setValueStateText(oError.message);
            } finally {
                oInput.setBusy(false);
            }
        },

        /**
         * Copies the value list's Out parameters from a value list row into the matching form fields.
         * @param {sap.m.VBox} oVBox Form container
         * @param {object} oVL Parsed value list from {@link #_parseValueList}
         * @param {object|null} oRow Selected value list row; null clears the fields
         * @private
         */
        _fillOutFields: function (oVBox, oVL, oRow) {
            oVL.outs.forEach(({ local, remote }) => {
                const oCtrl = oVBox.getItems().find((c) => c.getName?.() === local);
                oCtrl?.setValue(oRow?.[remote] ?? "");
            });
        }
    });
});