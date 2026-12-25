/*
 * toolkit.js
 *
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA  02111-1307  USA
 */

// Requires UserPreferences.js

// Global initializations of the toolkit: the document closes the open menu, combo box panel or dialog (a click outside, Escape) and answers Enter in a dialog
// (still page JavaScript: the converted classes it names, JSPopupMenu, JSComboBox and JSDialog, are in sh3djs/src/ui/)
var listener = function(ev) {
    if (JSPopupMenu.current != null
      && !JSComponent.isElementContained(ev.target, JSPopupMenu.current.getHTMLElement())) {
      // Clicked outside menu
      if (JSPopupMenu.closeOpenedMenu()) {
        ev.stopPropagation();
        ev.preventDefault();
      }
    }
  };
window.addEventListener("click", listener);
window.addEventListener("touchstart", listener);

document.addEventListener("keydown", function(ev) {
    if (ev.key == "Escape" || ev.keyCode == 27) {
      if (!JSComboBox.closeOpenedSelectionPanel()) {
        JSDialog.closeTopMostDialog();
        JSPopupMenu.closeOpenedMenu();
      }
    } else if (ev.keyCode == 13) {
      JSDialog.pressEnter(ev);
    }
  });


/**
 * A spinner component with -+ buttons able to decrease / increase edtied value.
 * @param {UserPreferences} preferences the current user preferences
 * @param {HTMLElement} spanElement span element on which the spinner is installed
 * @param {{format?: Format, nullable?: boolean, value?: number, minimum?: number, maximum?: number, stepSize?: number}} [options]
 * - format: number format to be used for this input - default to DecimalFormat for current content
 * - nullable: false if null/undefined is not allowed - default false
 * - value: initial value,
 * - minimum: minimum number value,
 * - maximum: maximum number value,
 * - stepSize: step between values when increment / decrement using UI - default 1
 * @constructor
 * @extends JSComponent
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
function JSSpinner(preferences, spanElement, options) {
  if (spanElement.tagName.toUpperCase() != "SPAN") {
    throw new Error("JSSpinner: please provide a span for the spinner to work - " + spanElement + " is not a span");
  }

  if (!options) { 
    options = {}; 
  }
  this.checkMinimumMaximum(options.minimum, options.maximum);

  if (!isNaN(parseFloat(options.minimum))) { 
    this.minimum = options.minimum;
  }
  if (!isNaN(parseFloat(options.maximum))) { 
    this.maximum = options.maximum;
  }
  if (isNaN(parseFloat(options.stepSize))) { 
    this.stepSize = 1; 
  } else {
    this.stepSize = options.stepSize;
  }
  if (typeof options.nullable == "boolean") { 
    this.nullable = options.nullable;
  } else {
    this.nullable = false; 
  }
  if (options.format instanceof Format) { 
    this.format = options.format;
  } else {
    this.format = new DecimalFormat(); 
  }

  var component = this;
  JSComponent.call(this, preferences, spanElement, true);

  spanElement.classList.add("spinner");
  
  this.textInput = document.createElement("input");
  this.textInput.type = "text";
  spanElement.appendChild(this.textInput);

  this.registerEventListener(this.textInput, "focus", function(ev) {
      component.updateUI();
    });
  this.registerEventListener(this.textInput, "focusout", function(ev) {
      component.updateUI();
    });

  this.registerEventListener(this.textInput, "input", function(ev) {
      if (component.isFocused()) {
        var pos = new ParsePosition(0);
        var inputValue = component.parseValueFromInput(pos);
        if (pos.getIndex() != component.textInput.value.length
            || inputValue == null && !component.nullable
            || (component.minimum != null && inputValue < component.minimum) 
            || (component.maximum != null && inputValue > component.maximum)) {
          component.textInput.style.color = "red";
        } else {
          component.textInput.style.color = null;
          component.value = inputValue;
        }
      }
    });

  this.registerEventListener(this.textInput, "blur", function(ev) {
      var inputValue = component.parseValueFromInput();
      if (inputValue == null && !component.nullable) {
        var restoredValue = component.value;
        if (restoredValue == null) {
          restoredValue = component.getDefaultValue();
        }
        inputValue = restoredValue;
      }
      component.textInput.style.color = null;
      component.setValue(inputValue);
    });

  this.initIncrementDecrementButtons(spanElement);

  Object.defineProperty(this, "width", {
      get: function() { return spanElement.style.width; },
      set: function(value) { spanElement.style.width = value; }
    });
  Object.defineProperty(this, "parentElement", {
      get: function() { return spanElement.parentElement; }
    });
  Object.defineProperty(this, "previousElementSibling", {
      get: function() { return spanElement.previousElementSibling; }
    });
  Object.defineProperty(this, "style", {
      get: function() { return spanElement.style; }
    });

  this.setValue(options.value);
}
JSSpinner.prototype = Object.create(JSComponent.prototype);
JSSpinner.prototype.constructor = JSSpinner;

/**
 * @return {Object} the value of this spinner
 */
JSSpinner.prototype.getValue = function() {
  return this.value;
}

/**
 * @param {Object} value the value of this spinner
 */
JSSpinner.prototype.setValue = function(value) {
  if (value instanceof BigDecimal) {
    value = value.doubleValue();
  }
  if (value != null && typeof value != "number") {
    throw new Error("JSSpinner: Expected values of type number");
  }
  if (value == null && !this.nullable) {
    value = this.getDefaultValue();
  }
  if (value != null && this.minimum != null && value < this.minimum) {
    value = this.minimum;
  }
  if (value != null && this.maximum != null && value > this.maximum) {
    value = this.maximum;
  }

  if (value != this.value) {
    this.value = value;
    this.updateUI();
  }
}

/**
 * @return {number} minimum of this spinner
 * @private
 */
JSSpinner.prototype.checkMinimumMaximum = function(minimum, maximum) {
  if (minimum != null && maximum != null && minimum > maximum) {
    throw new Error("JSSpinner: minimum is not below maximum - minimum = " + minimum + " maximum = " + maximum);
  }
}

/**
 * @return {boolean} <code>true</code> if this spinner may contain no value
 */
JSSpinner.prototype.isNullable = function() {
  return this.nullable;
}

/**
 * @param {boolean} nullable <code>true</code> if this spinner may contain no value
 */
JSSpinner.prototype.setNullable = function(nullable) {
  var containsNullValue = this.nullable && this.value === null;
  this.nullable = nullable;
  if (!nullable && containsNullValue) {
    this.value = this.getDefaultValue();
  }
}

/**
 * @return {Format} format used to format the value of this spinner
 */
JSSpinner.prototype.getFormat = function() {
  return this.format;
}

/**
 * @param {Format} format  format used to format the value of this spinner
 */
JSSpinner.prototype.setFormat = function(format) {
  this.format = format;
  this.updateUI();
}

/**
 * @return {number} minimum of this spinner
 */
JSSpinner.prototype.getMinimum = function() {
  return this.minimum;
}

/**
 * @param {number} minimum minimum value of this spinner
 */
JSSpinner.prototype.setMinimum = function(minimum) {
  this.checkMinimumMaximum(minimum, this.maximum);
  this.minimum = minimum; 
}

/**
 * @return {number} minimum of this spinner
 */
JSSpinner.prototype.getMinimum = function() {
  return this.minimum;
}

/**
 * @param {number} minimum minimum value of this spinner
 */
JSSpinner.prototype.setMinimum = function(minimum) {
  this.checkMinimumMaximum(minimum, this.maximum);
  this.minimum = minimum; 
}

/**
 * @return {number} maximum of this spinner
 */
JSSpinner.prototype.getMaximum = function() {
  return this.maximum;
}

/**
 * @param {number} maximum maximum value of this spinner
 */
JSSpinner.prototype.setMaximum = function(maximum) {
  this.checkMinimumMaximum(this.minimum, maximum);
  this.maximum = maximum; 
}

/**
 * @return {number} step size of this spinner
 */
JSSpinner.prototype.getStepSize = function() {
  return this.stepSize;
}

/**
 * @param {number} stepSize step size of this spinner
 */
JSSpinner.prototype.setStepSize = function(stepSize) {
  this.stepSize = stepSize; 
}

/**
 * @return {HTMLInputElement} underlying input element
 */
JSSpinner.prototype.getInputElement = function() {
  return this.textInput;
}

JSSpinner.prototype.addEventListener = function() {
  return this.textInput.addEventListener.apply(this.textInput, arguments);
}

JSSpinner.prototype.removeEventListener = function() {
  return this.textInput.removeEventListener.apply(this.textInput, arguments);
}

/**
 * Refreshes UI for current state / options. For instance, if format has changed, displayed text is updated.
 * @private
 */
JSSpinner.prototype.updateUI = function() {
  this.textInput.value = this.formatValueForUI(this.value);
}

/**
 * @param {ParsePosition} [parsePosition]
 * @return {number}
 * @private
 */
JSSpinner.prototype.parseValueFromInput = function(parsePosition) {
  if (!this.textInput.value || this.textInput.value.trim() == "") {
    if (this.nullable) {
      return null;
    } else {
      return this.value;
    }
  }
  return this.format.parse(this.textInput.value, 
      parsePosition != undefined ? parsePosition : new ParsePosition(0));
}

/**
 * @return {number}
 * @private
 */
JSSpinner.prototype.getDefaultValue = function() {
  var defaultValue = 0;
  if (this.minimum != null && this.minimum > defaultValue) {
    defaultValue = this.minimum;
  }
  if (this.maximum != null && this.maximum < defaultValue) {
    defaultValue = this.maximum;
  }
  return defaultValue;
}

/**
 * @param {number} value
 * @return {string}
 * @private
 */
JSSpinner.prototype.formatValueForUI = function(value) {
  if (value == null) {
    return "";
  }

  if (!this.isFocused()) {
    return this.format.format(value);
  }
  if (this.noGroupingFormat == null || this.lastFormat !== this.format) {
    // Format changed, compute focused format
    this.lastFormat = this.format;
    this.noGroupingFormat = this.lastFormat.clone();
    this.noGroupingFormat.setGroupingUsed(false);
  }
  return this.noGroupingFormat.format(value);
}

/**
 * @return {boolean} true if this spinner has focus
 * @private
 */
JSSpinner.prototype.isFocused = function() {
  return this.textInput === document.activeElement;
}

/**
 * Creates and initialize increment & decrement buttons + related keystrokes.
 * @private
 */
JSSpinner.prototype.initIncrementDecrementButtons = function(spanElement) {
  var component = this;
  this.incrementButton = document.createElement("button");
  this.incrementButton.setAttribute("increment", "");
  this.incrementButton.textContent = "+";
  this.incrementButton.tabIndex = -1;
  spanElement.appendChild(this.incrementButton);

  this.decrementButton = document.createElement("button");
  this.decrementButton.setAttribute("decrement", "");
  this.decrementButton.textContent = "-";
  this.decrementButton.tabIndex = -1;
  spanElement.appendChild(this.decrementButton);

  var incrementValue = function(ev) {
      var previousValue = component.value;
      if (previousValue == null || isNaN(previousValue)) {
        previousValue = component.getDefaultValue();
      }
      component.setValue(previousValue + component.stepSize);
      component.fireInputEvent();
    };
  var decrementValue = function(ev) {
      var previousValue = component.value;
      if (previousValue == null || isNaN(previousValue)) {
        previousValue = component.getDefaultValue();
      }
      component.setValue(previousValue - component.stepSize);
      component.fireInputEvent();
    };

  // Repeat incrementValue / decrementValue every 80 ms with an initial delay of 400 ms
  // while mouse button kept pressed, and ensure at least one change is triggered for a short click
  var repeatAction = function(ev, button, action) {
      if (component.isFocused()) {
        ev.preventDefault(); // Prevent input from losing focus 
      }
      var stopRepeatedTask = function(ev) {
          clearTimeout(taskId);
          button.removeEventListener("mouseleave", stopRepeatedTask);
          button.removeEventListener("mouseup", stopRepeatedTask);
        };
      var clickAction = function(ev) {
          clearTimeout(taskId);
          button.removeEventListener("click", clickAction);
          action();
        };
      button.addEventListener("click", clickAction);
      var repeatedTask = function() {
          action();
          taskId = setTimeout(repeatedTask, 80); 
        };
      var taskId = setTimeout(function() {
          button.removeEventListener("click", clickAction);
          button.addEventListener("mouseleave", stopRepeatedTask);
          button.addEventListener("mouseup", stopRepeatedTask);
          repeatedTask();
        }, 400);
    };
  var repeatIncrementValue = function(ev) {
      repeatAction(ev, component.incrementButton, incrementValue);
    };
  this.registerEventListener(component.incrementButton, "mousedown", repeatIncrementValue);
  
  var repeatDecrementValue = function(ev) {
      repeatAction(ev, component.decrementButton, decrementValue);
    };
  this.registerEventListener(component.decrementButton, "mousedown", repeatDecrementValue);

  this.registerEventListener(component.textInput, "keydown", function(ev) {
      var keyStroke = KeyStrokes.getKeyStrokeForEvent(ev, "keydown");
      if (keyStroke.lastIndexOf(" UP") > 0) {
        ev.stopImmediatePropagation();
        incrementValue();
      } else if (keyStroke.lastIndexOf(" DOWN") > 0) {
        ev.stopImmediatePropagation();
        decrementValue();
      }
    });
  this.registerEventListener(this.textInput, "focus", function(ev) {
      component.updateUI();
    });
}

/**
 * Fires an "input" event on behalf of underlying text input.
 * @private
 */
JSSpinner.prototype.fireInputEvent = function() {
  var ev = document.createEvent("Event");
  ev.initEvent("input", true, true);
  this.textInput.dispatchEvent(ev);
}

/**
 * Enables or disables this component.
 * @param {boolean} enabled
 */
JSSpinner.prototype.setEnabled = function(enabled) {
  this.textInput.disabled = !enabled;
  this.incrementButton.disabled = !enabled;
  this.decrementButton.disabled = !enabled;
}




/*
 * @typedef {{
 *   visibleColumnNames?: string[],
 *   expandedRowsIndices?: number[],
 *   expandedRowsValues?: any[],
 *   sort?: { columnName: string, direction: "asc" | "desc" }
 * }} TreeTableState
 * @property TreeTableState.expandedRowsIndices index in filtered and sorted rows, expandedRowsValues can also be used but not both (expandedRowsValues will be preferred)
 * @property TreeTableState.expandedRowsValues expanded rows listed by their values. It takes precedence over expandedRowsIndices but achieves the same goal
 */
/*
 * @typedef {{
 *   columns: {
 *       name: string,
 *       orderIndex: number,
 *       label: string,
 *       defaultWidth?: string
 *   }[],
 *   renderCell: function(value: any, columnName: string, cell: HTMLElement): void,
 *   getValueComparator: function(sortConfig?: { columnName: string, direction: "asc" | "desc" }): function(value1: any, value2: any),
 *   selectionChanged: function(values: any[]): void,
 *   rowDoubleClicked: function(value: any): void,
 *   expandedRowsChanged: function(expandedRowsValues: any[], expandedRowsIndices: number[]): void,
 *   sortChanged: function(sort: { columnName: string, direction: "asc" | "desc" }): void,
 *   initialState?: TreeTableState
 * }} TreeTableModel
 * @property TreeTableModel.renderCell render cell to given html element for given value, column name
 * @property TreeTableModel.selectionChanged called when a row selection changes, passing updated selected values
 * @property TreeTableModel.rowDoubleClicked called when a row is double clicked, passing row's value
 */

/**
 * A flexible tree table which allows grouping (tree aspect), sorting, some inline edition, single/multi selection, contextual menu, copy/paste.
 * @param {HTMLElement} container html element on which this component is installed
 * @param {UserPreferences} preferences the current user preferences
 * @param {TreeTableModel} model table's configuration
 * @param {{value: any, children: {value, children}[] }[]} [data] data source for this tree table - defaults to empty data
 * @constructor
 * @extends JSComponent
 * @author Louis Grignon
 */
function JSTreeTable(container, preferences, model, data) {
  JSComponent.call(this, preferences, container, true);
  
  /**
   * @type {TreeTableState}
   */
  this.state = {};
  this.selectedRowsValues = [];
  
  this.tableElement = document.createElement("div");
  this.tableElement.classList.add("tree-table");
  container.appendChild(this.tableElement);
  this.setModel(model);
  this.setData(data ? data : []);
}
JSTreeTable.prototype = Object.create(JSComponent.prototype);
JSTreeTable.prototype.constructor = JSTreeTable;

/**
 * Sets data and updates rows in UI.
 * @param {{value: any, children: {value, children}[] }[]} data
 */
JSTreeTable.prototype.setData = function(data) {
  this.data = data;

  var expandedRowsValues = this.getExpandedRowsValues();
  if (expandedRowsValues != null) {
    this.updateState({
        expandedRowsValues: expandedRowsValues
      });
  }

  if (this.isDisplayed()) {
    this.generateTableRows();
    this.fireExpandedRowsChanged();
  }
}

/**
 * Updates in UI the data of the row matching the given value.
 * @param {any} value
 * @param {string} [columnName] name of the column which may have changed 
 */
JSTreeTable.prototype.updateRowData = function(value, columnName) {
  if (this.isDisplayed()) {
    if (!this.state.sort 
        || this.state.sort.columnName == null
        || (columnName !== undefined && this.state.sort.columnName != columnName)) {
      var columnNames = this.getColumnNames();
      var columnIndex = columnName !== undefined
          ? columnNames.indexOf(columnName)
          : 0;
      if (columnIndex >= 0) {
        var rows = this.bodyElement.children;
        for (var i = 0; i < rows.length; i++) {
          var row = rows[i];
          if (row._model.value === value) {
            if (columnName !== undefined) {
              this.model.renderCell(value, columnName, row.children[columnIndex]);
            } else {
              for (var j = 0; j < columnNames.length; j++) {
                this.model.renderCell(value, columnNames[j], row.children[j]);
              }
            }
            break;
          }
        }
      }
    } else {
      this.generateTableRows();
    }
  }
}

/**
 * Gets current table data
 * @return {{value: any, children: {value, children}[] }[]}
 */
JSTreeTable.prototype.getData = function() {
  return this.data;
}

/**
 * @param {TreeTableModel} model
 */
JSTreeTable.prototype.setModel = function(model) {
  this.model = model;

  this.updateState(model.initialState);
  this.columnsWidths = this.getColumnsWidthByName();

  if (this.isDisplayed()) {
    this.generateTableHeaders();
    this.generateTableRows();
  }
}

/**
 * @private
 */
JSTreeTable.prototype.isDisplayed = function() {
  return window.getComputedStyle(this.getHTMLElement()).display != "none";
}

/**
 * @param {any[]} values
 */
JSTreeTable.prototype.setSelectedRowsByValue = function(values) {
  this.selectedRowsValues = values.slice(0);
  if (this.isDisplayed()) {
    this.expandGroupOfSelectedRows(values);
    var rows = this.bodyElement.children;
    // Unselect all
    for (var j = 0; j < rows.length; j++) {
      var row = rows[j];
      row._model.selected = false;
      row.classList.remove("selected");
    }
    // Select values
    for (var i = 0; i < values.length; i++) {
      for (var j = 0; j < rows.length; j++) {
        var row = rows[j];
        if (row._model.value === values [i]) {
          this.selectRowAt(j);
          break;
        }
      }
    }
    this.scrollToSelectedRowsIfNotVisible();
  }
}

/**
 * Selects the row at the given <code>index</code> and its children.
 * @param {number} index
 * @private
 */
JSTreeTable.prototype.selectRowAt = function(index) {
  var rows = this.bodyElement.children;
  var row = rows[index];
  row._model.selected = true;
  row.classList.add("selected");
  if (row._model.group
      && row._model.collapsed === false) {
    // Change children selection of expanded group
    for (var i = index + 1; i < rows.length; i++) {
      var childrenRow = rows[i];
      if (childrenRow._model.parentGroup
          && childrenRow._model.parentGroup.value === row._model.value) {
        this.selectRowAt(i);
      }
    }
  }
}
  
/**
 * Expands the parents of the given values when they are collapsed.
 * @private
 */
JSTreeTable.prototype.expandGroupOfSelectedRows = function(values) {
  if (this.isDisplayed()) {
    var rows = this.bodyElement.children;
    for (var i = 0; i < values.length; i++) {
      for (var j = 0; j < rows.length; j++) {
        var row = rows[j];
        if (row._model.value === values [i]) {
          if (row._model.hidden) {
            this.expandOrCollapseRow(row._model.parentGroup, true);
            // Find parent group
            for (var k = j - 1; k >= 0; k--) {
              if (row._model.parentGroup.value === rows[k]._model.value) {
                rows[k]._model.collapsed = false;
                rows[k].classList.remove("collapsed");
                // Make sibling rows visible
                for (k++; k < rows.length; k++) {
                  var childrenRow = rows[k];
                  if (childrenRow._model.parentGroup
                      && childrenRow._model.parentGroup.value === row._model.parentGroup.value) {
                    childrenRow._model.hidden = false;
                    childrenRow.style.display = "flex";
                  }
                }
                if (row._model.parentGroup.parentGroup) {
                  this.expandGroupOfSelectedRows([row._model.parentGroup.value]);
                }
                break;
              } 
            }
          }
          break;
        }
      }
    }
  }
}

/**
 * @private
 */
JSTreeTable.prototype.scrollToSelectedRowsIfNotVisible = function() {
  var selectedRows = this.bodyElement.querySelectorAll(".selected");
  if (selectedRows.length > 0) {
    // If one selected row is visible, do not change scroll
    for (var i = 0; i < selectedRows.length; i++) {
      var selectedRow = selectedRows[i];
      var rowTop = selectedRow.offsetTop - this.bodyElement.offsetTop;
      var rowBottom = rowTop + selectedRow.clientHeight;
      if (rowTop >= this.bodyElement.scrollTop && rowBottom <= (this.bodyElement.scrollTop + this.bodyElement.clientHeight)) {
        return;
      }
    }

    this.bodyElement.scrollTop = selectedRows[0].offsetTop - this.bodyElement.offsetTop;
  }
}

/**
 * @return {any[]} expanded rows by their values
 * @private
 */
JSTreeTable.prototype.getExpandedRowsValues = function() {
  if (this.state && this.state.expandedRowsValues) {
    return this.state.expandedRowsValues;
  }
  return undefined;
}

/**
 * @private
 */
JSTreeTable.prototype.fireExpandedRowsChanged = function() {
  if (this.state.expandedRowsValues != null) {
    this.updateExpandedRowsIndices();
    this.model.expandedRowsChanged(this.state.expandedRowsValues, this.state.expandedRowsIndices);
  }
}

/**
 * Refreshes expandedRowsIndices from expandedRowsValues
 * @private
 */
JSTreeTable.prototype.updateExpandedRowsIndices = function() {
  if (this.state.expandedRowsValues != null 
      && this.data != null 
      && this.data.sortedList != null) {
    this.state.expandedRowsIndices = [];
    for (var i = 0; i < this.data.sortedList.length; i++) {
      var value = this.data.sortedList[i].value;
      if (this.state.expandedRowsValues.indexOf(value) > -1) {
        this.state.expandedRowsIndices.push(i);
      }
    }
  }
}

/**
 * @private
 */
JSTreeTable.prototype.fireSortChanged = function() {
  if (this.state.sort != null) {
    this.model.sortChanged(this.state.sort);
  }
}

/**
 * @param {Partial<TreeTableState>} [stateProperties]
 * @private
 */
JSTreeTable.prototype.updateState = function(stateProperties) {
  if (stateProperties) {
    CoreTools.merge(this.state, stateProperties);
  }
}

/**
 * @return {function(value1: any, value2: any)}
 * @private
 */
JSTreeTable.prototype.getValueComparator = function() {
  return this.model.getValueComparator(this.state.sort);
}

/**
 * @private
 */
JSTreeTable.prototype.generateTableHeaders = function() {
  var treeTable = this;

  var head = this.tableElement.querySelector("[header]");
  if (!head) {
    head = document.createElement("div");
    head.setAttribute("header", "true");
    this.tableElement.appendChild(head);
    this.tableElement.appendChild(document.createElement("br"));
  }
  head.innerHTML = "";

  var columns = this.getColumns();
  for (var i = 0; i < columns.length; i++) {
    var column = columns[i];
    var headCell = document.createElement("div");
    head.appendChild(headCell);
    headCell.setAttribute("cell", "true");
    headCell.textContent = column.label;
    headCell.dataset["name"] = column.name;
    if (this.state.sort && this.state.sort.columnName == column.name) {
      headCell.classList.add("sort");
      if (this.state.sort.direction == "desc") {
        headCell.classList.add("descending");
      }
    }

    headCell.style.width = treeTable.getColumnWidth(column.name);
  }
  this.registerEventListener(head.children, "click", function(ev) {
      var columnName = this.dataset["name"];
      var descending = this.classList.contains("sort") && !this.classList.contains("descending");
      treeTable.sortTable(columnName, descending);
    });
}

/**
 * @private
 */
JSTreeTable.prototype.generateTableRows = function() {
  var treeTable = this;
  var tableRowsGenerator = function() {
      var scrollTop = 0;
      if (treeTable.bodyElement) {
        scrollTop = treeTable.bodyElement.scrollTop;
        treeTable.bodyElement.parentElement.removeChild(treeTable.bodyElement);
      }
      treeTable.bodyElement = document.createElement("div");
      treeTable.bodyElement.setAttribute("body", "true");
    
      // Generate simplified table model: a sorted list of items
      var sortedList = treeTable.data.sortedList = [];
      var comparator = treeTable.getValueComparator();
    
      /**
       * @param {{value: any, children: any[]}[]} currentNodes
       * @param {number} currentIndentation
       * @param {any} [parentGroup]
       * @return {Object[]} generated children items
       */
      var sortDataTree = function(currentNodes, currentIndentation, parentGroup) {
          // Children nodes are hidden by default, and will be flagged as visible with setCollapsed, see below
          var hideChildren = currentIndentation > 0;
          var sortedCurrentNodes = comparator != null
              ? currentNodes.sort(function(leftNode, rightNode) {
                    return comparator(leftNode.value, rightNode.value);
                  })
              : currentNodes;
          var currentNodesItems = [];
          for (var i = 0; i < sortedCurrentNodes.length; i++) {
            var currentNode = sortedCurrentNodes[i];
            var currentNodeSelected = treeTable.selectedRowsValues.indexOf(currentNode.value) > -1;
            var selected = (parentGroup && parentGroup.selected) || currentNodeSelected;
            var sortedListItem = {
              value: currentNode.value,
              indentation: currentIndentation,
              group: false,
              parentGroup: parentGroup,
              selected: selected,
              hidden: hideChildren,
              collapsed: undefined,
              childrenItems: undefined,
              setCollapsed: function() {},
              isInCollapsedGroup: function() {
                var parent = this;
                while ((parent = parent.parentGroup)) {
                  if (parent.collapsed === true) {
                    return true;
                  }
                }
                return false;
              }
            };
            currentNodesItems.push(sortedListItem);
            sortedList.push(sortedListItem);
      
            // Create node's children items
            if (Array.isArray(currentNode.children) && currentNode.children.length > 0) {
              sortedListItem.group = true;
              sortedListItem.collapsed = true;
              sortedListItem.childrenItems = sortDataTree(currentNode.children, currentIndentation + 1, sortedListItem);
              sortedListItem.setCollapsed = (function(item) {
                  return function(collapsed) {
                    item.collapsed = collapsed;
                    for (var i = 0; i < item.childrenItems.length; i++) {
                      item.childrenItems[i].hidden = collapsed;
                    }
                  }
                })(sortedListItem);
            }
          }
      
          return currentNodesItems;
        };
      sortDataTree(treeTable.data.slice(0), 0);
    
      // Synchronize expandedRowsIndices/expandedRowsValues & flag groups as expanded, and children as visible
      treeTable.updateExpandedRowsIndices();
      if (treeTable.state.expandedRowsIndices && treeTable.state.expandedRowsIndices.length > 0) {
        var expandedRowsValues = [];
        for (var i = 0; i < treeTable.state.expandedRowsIndices.length; i++) {
          var item = sortedList[treeTable.state.expandedRowsIndices[i]];
          if (item) {
            expandedRowsValues.push(item.value);
            if (!item.isInCollapsedGroup()) {
              item.setCollapsed(false);
            }
          }
        }
        if (expandedRowsValues.length > 0) {
          treeTable.state.expandedRowsValues = expandedRowsValues;
        }
      }
    
      // Generate DOM for items
      var columnNames = treeTable.getColumnNames();
      for (var i = 0; i < sortedList.length; i++) {
        var row = treeTable.generateRowElement(columnNames, i, sortedList[i]);
        treeTable.bodyElement.appendChild(row);
      }
    
      treeTable.tableElement.appendChild(treeTable.bodyElement);
  
      treeTable.bodyElement.scrollTop = scrollTop;
      delete treeTable.generatingTableRows;
    };
    
  if (this.data) {
    if (treeTable.bodyElement) {
      if (!this.generatingTableRows) {
        // Invoke later table update
        this.generatingTableRows = true;
        setTimeout(tableRowsGenerator, 0);
      }
    } else {
      // Ensure body element exists
      tableRowsGenerator();
    }
  }
}

/**
 * @param {string[]} columnNames
 * @param {number} rowIndex
 * @param {{
        value: any,
        indentation: number,
        group: boolean,
        selected: boolean,
        hidden: boolean,
        collapsed?: boolean,
        childrenItems?: boolean,
        setCollapsed: function(),
    }} rowModel
 * @private
 */
JSTreeTable.prototype.generateRowElement = function(columnNames, rowIndex, rowModel) {
  var treeTable = this;
  var row = document.createElement("div");
  row.setAttribute("row", "true");

  var mainCell = null;
  for (var j = 0; j < columnNames.length; j++) {
    var columnName = columnNames[j];
    var cell = document.createElement("div");
    cell.setAttribute("cell", "true");
    this.model.renderCell(rowModel.value, columnName, cell);
    cell.style.width = this.getColumnWidth(columnName);

    if (mainCell == null || cell.classList.contains("main")) {
      mainCell = cell;
    }

    row.appendChild(cell);
  }

  if (mainCell != null) {
    mainCell.classList.add("main");
    mainCell.style.paddingLeft = (15 + rowModel.indentation * 10) + "px";
    if (rowModel.group) {
      this.registerEventListener(mainCell, "click", function(ev) {
          if (ev.clientX < 16) {
            ev.stopImmediatePropagation();
            var expanded = mainCell.parentElement.classList.contains("collapsed");
            treeTable.expandOrCollapseRow(rowModel, expanded);
            mainCell.parentElement._model.collapsed = !expanded;
            if (expanded) {
              mainCell.parentElement.classList.remove("collapsed");
            } else {
              mainCell.parentElement.classList.add("collapsed");
            }
            var rows = treeTable.bodyElement.children;
            for (var i = 0; i < rows.length; i++) {
              var row = rows[i];
              var rowCollapsed = rows[i]._model.isInCollapsedGroup();
              if (expanded && rows[i]._model.hidden !== rowCollapsed) {
                rows[i].classList.add("selected");
              }
              rows[i]._model.hidden = rowCollapsed;
              rows[i].style.display = rowCollapsed ? "none" : "flex";
            }
          }
          return false;
        });

      row.classList.add("group");
      if (rowModel.collapsed) {
        row.classList.add("collapsed");
      }
    }
  }
  if (rowModel.hidden) {
    row.style.display = "none";
  }
  if (rowModel.selected) {
    row.classList.add("selected");
  }

  this.registerEventListener(row, "click", function(ev) {
      var row = this;
      var rowValue = row._model.value;
  
      if (OperatingSystem.isMacOSX() ? ev.metaKey : ev.ctrlKey) {
        var index = treeTable.selectedRowsValues.indexOf(rowValue);
        if (index < 0) {
          row.classList.add("selected");
          treeTable.selectedRowsValues.push(rowValue);
        } else {
          row.classList.remove("selected");
          treeTable.selectedRowsValues.splice(index, 1);
        }
      } else {
        row.classList.add("selected");
        treeTable.selectedRowsValues = [rowValue];
      }
      if (typeof treeTable.model.selectionChanged == "function") {
        treeTable.model.selectionChanged(treeTable.selectedRowsValues);
      }
    });
  this.registerEventListener(row, "dblclick", function(ev) {
      if (typeof treeTable.model.rowDoubleClicked == "function") {
        var row = this;
        var rowValue = row._model.value;
        treeTable.model.rowDoubleClicked(rowValue);
      }
    });

  row._model = rowModel;
  return row;
}

/**
 * @param {Object} rowModel
 * @param {boolean} expand true if expanded, false if collapsed
 * @private
 */
JSTreeTable.prototype.expandOrCollapseRow = function(rowModel, expand) {
  var treeTable = this;

  // TODO Test on touch device
  if (treeTable.state.expandedRowsValues == null) {
    treeTable.state.expandedRowsValues = [];
  }
  var index = treeTable.state.expandedRowsValues.indexOf(rowModel.value);
  if (expand) {
    if (index < 0) {
      treeTable.state.expandedRowsValues.push(rowModel.value);
      this.fireExpandedRowsChanged();
    }
  } else {
    if (index >= 0) {
      treeTable.state.expandedRowsValues.splice(index, 1);
      this.fireExpandedRowsChanged();
    }
  }
}

/**
 * @param {string} columnName
 * @param {boolean} descending
 * @private
 */
JSTreeTable.prototype.sortTable = function(columnName, descending) {
  if (!this.state.sort) {
    this.state.sort = {};
  }
  this.state.sort.columnName = columnName;
  this.state.sort.direction = descending ? "desc" : "asc";

  this.fireSortChanged(this.state.sort);
}

/**
 * @param {string} columnName
 * @return {string} css width value, e.g. "2em"
 * @private
 */
JSTreeTable.prototype.getColumnWidth = function(columnName) {
  return this.columnsWidths[columnName];
}

/**
 * @private
 */
JSTreeTable.prototype.getColumns = function() {
  return this.model.columns.slice(0);
}

/**
 * Returns the names of the columns displayed in this table.
 * @return {string[]} 
 * @private
 */
JSTreeTable.prototype.getColumnNames = function() {
  var columnNames = new Array(this.model.columns.length);
  for (var i = 0; i < columnNames.length; i++) {
    columnNames[i] = this.model.columns[i].name;
  }
  return columnNames;
}

/**
 * @return {{[name: string]: string}}
 * @see getColumnWidth(name)
 * @private
 */
JSTreeTable.prototype.getColumnsWidthByName = function() {
  var columns = this.model.columns;
  var widths = {};
  for (var i = 0; i < columns.length; i++) {
    var column = columns[i];
    var width = column.defaultWidth ? column.defaultWidth : "6rem";
    widths[column.name] = width;
  }
  return widths;
}

/** 
 * Removes components added to this panel and their listeners.
 */
JSTreeTable.prototype.dispose = function() {
  this.unregisterEventListeners();
  this.container.removeChild(this.tableElement);
}