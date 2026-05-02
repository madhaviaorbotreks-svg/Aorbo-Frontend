# BUG FIX DOCUMENTATION REPORT
**Project**   : Arbo Trek (arbo-trck)
**Report Type**: Complete Bug Fix Documentation
**Date**      : March 23, 2026
**Fixed By**  : Madhavi
**Total Bugs** : 15

---

═══════════════════════════════════════════════════════════════
                    PREVIOUS 8 BUGS (Bugs #1–#8)
═══════════════════════════════════════════════════════════════

─────────────────────────────────────────────────────────────
BUG #1 — Trek Creation Without Filling Accommodations
─────────────────────────────────────────────────────────────
Description   : Trek creation was allowed even when the Accommodations
                section was left completely empty. No validation existed
                to enforce that accommodations must be filled before
                submitting the trek creation form.

Root Cause    : The `validateTrekPayload()` function in `trekApiTransformer.js`
                did not include `accommodations` in its required fields list.
                The backend route validator in `trekRoutes.js` also had no
                check for the accommodations array.

Files Changed :
  Frontend: arbo-trck-web/src/lib/trekApiTransformer.js
  Backend : arbo-trck-back/routes/vendor/trekRoutes.js

Line Numbers  :
  trekApiTransformer.js  — Line 136–139: Added 'accommodations' to requiredFields array
  trekApiTransformer.js  — Line 136: Added fieldLabel entry 'accommodations: Accommodations'
  trekRoutes.js          — Line 295–303: Added body("accommodations").notEmpty().isArray({min:1})
                           in validateLimitedTrekUpdate middleware

Fix Applied   :
  BEFORE: requiredFields array did not contain 'accommodations'
  AFTER : 'accommodations' added to requiredFields; backend validator added
          body("accommodations").notEmpty().withMessage("Accommodations are required")
          .isArray({ min: 1 }).withMessage("Accommodations must be a non-empty array")

Comment Added :
  // BUG FIX: Added validation to ensure accommodations field is
  // required before trek creation is allowed. Trek creation is
  // now blocked if accommodations are empty.

Status        : ✅ Fixed
─────────────────────────────────────────────────────────────

─────────────────────────────────────────────────────────────
BUG #2 — Trek Duration Accepting 3-Digit Numbers
─────────────────────────────────────────────────────────────
Description   : The "Number of Days" input field in the Dates & Pricing
                section accepted values of 100 and above (3+ digits).
                A trek duration of 100+ days is unrealistic and should
                be blocked at every level.

Root Cause    : No keydown handler, no onChange cap, no max attribute,
                and no validator range existed for the duration_days field.
                The input was a plain number field with no upper bound.

Files Changed :
  Frontend: arbo-trck-web/src/components/trek-form/DatesPricingSection.jsx
  Frontend: arbo-trck-web/src/lib/trekApiTransformer.js
  Backend : arbo-trck-back/routes/vendor/trekRoutes.js

Line Numbers  :
  DatesPricingSection.jsx — Line 392–410: Added blockDurationOverTwoDigits() keydown handler
  DatesPricingSection.jsx — Line 527–535: onChange cap: if raw > 99 return; onKeyDown added; max="99"
  trekApiTransformer.js   — Line 230–233: Added range check duration_days 1–99
  trekRoutes.js           — Line 114–120: body("duration_days").isInt({ min:1, max:99 })

Fix Applied   :
  BEFORE: <Input type="number" onChange={...} /> — no restriction
  AFTER : onKeyDown={blockDurationOverTwoDigits}, onChange caps at 99,
          max="99", validator isInt({min:1, max:99}) on both frontend and backend

Comment Added :
  // BUG FIX: Restricted trek duration (number of days) input to
  // a maximum of 2 digits (1–99). Input is now locked to prevent
  // entering 3-digit numbers (100 and above). Validation applied
  // at both input level and form submission level.

Status        : ✅ Fixed
─────────────────────────────────────────────────────────────

─────────────────────────────────────────────────────────────
BUG #3 — Stages & Routes Accessible Without Completing Dates & Pricing
─────────────────────────────────────────────────────────────
Description   : The "Trek Stages & Route" accordion section could be
                opened and edited even when the "Dates & Pricing" section
                was incomplete. This caused invalid stage data to be
                submitted without required pricing context.

Root Cause    : The `handleAccordionChange()` function in `TrekFormContainer.jsx`
                had no guard checking whether Dates & Pricing was complete
                before allowing the Stages section to open.

Files Changed :
  Frontend: arbo-trck-web/src/components/trek-form/TrekFormContainer.jsx

Line Numbers  :
  TrekFormContainer.jsx — Line 315–335: Added isOpeningStages guard in handleAccordionChange()
  TrekFormContainer.jsx — Line 837: Second instance of the same guard (duplicate accordion handler)

Fix Applied   :
  BEFORE: handleAccordionChange() set accordion state directly with no section dependency check
  AFTER : Added check: if user opens "stages" and getDatesPricingStatus().status !== "Completed",
          show toast.error and remove "stages" from the new accordion value

Comment Added :
  // BUG FIX: Locked Stages & Routes section — access is now
  // restricted until Dates & Pricing section is fully completed.

Status        : ✅ Fixed
─────────────────────────────────────────────────────────────

─────────────────────────────────────────────────────────────
BUG #4 — No Date Restriction in Stages & Routes Date Fields
─────────────────────────────────────────────────────────────
Description   : The date/time picker fields inside the Stages & Routes
                section had no minimum date restriction. Vendors could
                select past dates or dates outside the trek's scheduled
                service dates, leading to invalid stage data.

Root Cause    : The date input fields in `TrekStagesSection.jsx` had no
                `min` attribute and no dependency on the trek's
                `selectedServiceDates` from context.

Files Changed :
  Frontend: arbo-trck-web/src/components/trek-form/TrekStagesSection.jsx

Line Numbers  :
  TrekStagesSection.jsx — Line 592–600: Added minDate derived from selectedServiceDates
                          or today as fallback; applied to date picker
  TrekStagesSection.jsx — Line 688–695: Second date picker instance — same min restriction applied
  TrekStagesSection.jsx — Line 691–694: Comment explaining dependency on main trek dates

Fix Applied   :
  BEFORE: Date picker had no min attribute — any date could be selected
  AFTER : min date set to earliest selectedServiceDate from context,
          falling back to today's date if no service dates are set

Comment Added :
  // BUG FIX: Added date restriction in Stages & Routes date picker.
  // BUG FIX: Established dependency between main trek dates and
  // stage date picker minimum date.

Status        : ✅ Fixed
─────────────────────────────────────────────────────────────

─────────────────────────────────────────────────────────────
BUG #5 — Price Per Person — No 5-Digit Restriction
─────────────────────────────────────────────────────────────
Description   : The "Price per Person (₹)" input field accepted values
                of 100,000 and above (6+ digits) and also accepted
                decimal/float values. Only whole numbers up to 99,999
                should be allowed.

Root Cause    : No keydown handler, no onChange integer enforcement,
                no max attribute, and no backend validator range existed
                for the base_price field.

Files Changed :
  Frontend: arbo-trck-web/src/components/trek-form/DatesPricingSection.jsx
  Frontend: arbo-trck-web/src/lib/trekApiTransformer.js
  Backend : arbo-trck-back/routes/vendor/trekRoutes.js

Line Numbers  :
  DatesPricingSection.jsx — Line 372–390: Added blockPriceOverFiveDigits() keydown handler
  DatesPricingSection.jsx — Line 606–617: onChange: parseInt(), cap at 99999, onKeyDown added; max="99999", step="1"
  trekApiTransformer.js   — Line 221–228: Added isInteger + range check 1–99999
  trekRoutes.js           — Line 130–138: body("base_price").isInt({ min:1, max:99999 })

Fix Applied   :
  BEFORE: <Input type="number" onChange={...} /> — no restriction, floats allowed
  AFTER : onKeyDown={blockPriceOverFiveDigits} blocks 6th digit and decimals;
          onChange uses parseInt(); max="99999"; step="1";
          backend validator isInt({min:1, max:99999})

Comment Added :
  // BUG FIX: Restricted Price per Person (₹) input to a maximum
  // of 5 digits (1–99999). The 6th digit is now blocked at keypress
  // level. Decimal/float values are not allowed — only integers
  // are accepted. Validation applied at input, onChange, form
  // submission, and backend levels.

Status        : ✅ Fixed
─────────────────────────────────────────────────────────────

─────────────────────────────────────────────────────────────
BUG #6 — Total Group Size — No 2-Digit Restriction
─────────────────────────────────────────────────────────────
Description   : The "Total Group Size" input field accepted values of
                100 and above (3+ digits). Group size should be capped
                at 99 (2 digits maximum).

Root Cause    : No keydown handler, no onChange cap, no max attribute,
                and no backend validator range existed for the
                max_participants field.

Files Changed :
  Frontend: arbo-trck-web/src/components/trek-form/DatesPricingSection.jsx
  Frontend: arbo-trck-web/src/lib/trekApiTransformer.js
  Backend : arbo-trck-back/routes/vendor/trekRoutes.js

Line Numbers  :
  DatesPricingSection.jsx — Line 411–428: Added blockGroupSizeOverTwoDigits() keydown handler
  DatesPricingSection.jsx — Line 637–649: onChange: cap at 99, onKeyDown added; max="99"
  trekApiTransformer.js   — Line 212–219: Added range check 0–99
  trekRoutes.js           — Line 141–148: body("max_participants").isInt({ min:0, max:99 })

Fix Applied   :
  BEFORE: <Input type="number" onChange={...} /> — no restriction
  AFTER : onKeyDown={blockGroupSizeOverTwoDigits} blocks 3rd digit;
          onChange caps at 99; max="99";
          backend validator isInt({min:0, max:99})

Comment Added :
  // BUG FIX: Restricted Total Group Size input to a maximum
  // of 2 digits (0–99). The 3rd digit is now blocked at keypress
  // level. Values of 100 and above are rejected. Validation
  // applied at input, onChange, form submission, and backend levels.

Status        : ✅ Fixed
─────────────────────────────────────────────────────────────

─────────────────────────────────────────────────────────────
BUG #7 — Trek Creation Without Filling Inclusions & Exclusions
─────────────────────────────────────────────────────────────
Description   : Trek creation was allowed even when the Inclusions and/or
                Exclusions sections were left completely empty. Both fields
                are mandatory and should block submission if empty.
                Additionally, the system was silently injecting default
                inclusions, masking the empty state.

Root Cause    : `validateTrekPayload()` had no check for inclusions/exclusions.
                `InclusionsSection.jsx` had no inline error display.
                `TrekFormContainer.jsx` did not propagate inclusion/exclusion
                errors to the UI. The transformer was silently defaulting
                inclusions to a pre-filled list.

Files Changed :
  Frontend: arbo-trck-web/src/lib/trekApiTransformer.js
  Frontend: arbo-trck-web/src/components/trek-form/InclusionsSection.jsx
  Frontend: arbo-trck-web/src/components/trek-form/TrekFormContainer.jsx
  Backend : arbo-trck-back/routes/vendor/trekRoutes.js

Line Numbers  :
  trekApiTransformer.js  — Line 193–207: Added explicit checks for inclusions and exclusions arrays
  InclusionsSection.jsx  — Line 905–912: Added inline error display for exclusions validation error
  TrekFormContainer.jsx  — Line 397–404: Added comments confirming inclusions/exclusions errors
                           are pushed into context via setValidationErrors()
  trekRoutes.js          — Line 197–205: body("exclusions").notEmpty().isArray({min:1})

Fix Applied   :
  BEFORE: No validation for inclusions/exclusions; silent default inclusions injected
  AFTER : Explicit errors set: "Please add at least one Inclusion/Exclusion before creating the trek."
          Inline error shown in InclusionsSection.jsx; backend blocks empty exclusions array

Comment Added :
  // BUG FIX: Added validation to ensure Inclusions field is
  // required before trek creation is allowed.
  // BUG FIX: Added validation to ensure Exclusions field is
  // required before trek creation is allowed.

Status        : ✅ Fixed
─────────────────────────────────────────────────────────────

─────────────────────────────────────────────────────────────
BUG #8 — Red Star (*) Marked Fields Not Validated
─────────────────────────────────────────────────────────────
Description   : Several fields marked with a red star (*) as mandatory
                in the Trek Creation form were not actually validated on
                submission. Fields like Trek Captain, Trek Cities,
                Operating Days, and Service Dates could be left empty
                and the form would still submit.

Root Cause    : `validateTrekPayload()` only checked a small subset of
                fields. `captain_id`, `city_ids`, `selectedServiceDays`,
                and `selectedServiceDates` were missing from the required
                fields list. No inline error messages existed for these
                fields. Backend validators also lacked checks for
                `captain_id` and `city_ids`.

Files Changed :
  Frontend: arbo-trck-web/src/lib/trekApiTransformer.js
  Frontend: arbo-trck-web/src/components/trek-form/TrekFormContainer.jsx
  Frontend: arbo-trck-web/src/components/trek-form/BasicInfoSection.jsx
  Frontend: arbo-trck-web/src/components/trek-form/DatesPricingSection.jsx
  Backend : arbo-trck-back/routes/vendor/trekRoutes.js

Line Numbers  :
  trekApiTransformer.js  — Line 128–150: Added captain_id, selectedServiceDays,
                           selectedServiceDates, city_ids to requiredFields array
                           and fieldLabels map
  trekApiTransformer.js  — Line 152–160: Added inline error propagation logic
  TrekFormContainer.jsx  — Line 397–432: setValidationErrors() pushes all errors
                           to context; auto-scroll to first error field
  BasicInfoSection.jsx   — Line 1226–1240: Inline error display for captain_id
                           and city_ids validation errors
  DatesPricingSection.jsx — Line 899–910: Inline error display for selectedServiceDays
                            and selectedServiceDates
  trekRoutes.js          — Line 78–100: body("captain_id").notEmpty().isInt({min:1})
                           body("city_ids").notEmpty().isArray({min:1})

Fix Applied   :
  BEFORE: captain_id, city_ids, selectedServiceDays, selectedServiceDates
          not in requiredFields; no inline errors; backend had no validators
  AFTER : All four fields added to requiredFields with human-readable labels;
          inline errors shown per field; backend validators added for captain_id and city_ids;
          auto-scroll to first failing field on submission

Comment Added :
  // BUG FIX: Added required field validation for all red star (*)
  // marked fields in the Trek Creation form. Form submission is
  // now blocked if any mandatory red star field is left empty.
  // Validation applied at frontend field level, validateTrekPayload
  // level, and backend route validator level.

Status        : ✅ Fixed
─────────────────────────────────────────────────────────────

═══════════════════════════════════════════════════════════════
                    NEW 8 BUGS (Bugs #9–#15)
═══════════════════════════════════════════════════════════════

─────────────────────────────────────────────────────────────
BUG #9 — "Basic Information" Heading Displayed Twice
─────────────────────────────────────────────────────────────
Description   : The heading "Basic Information" was appearing twice on
                the Trek Creation form. It was rendered once in the
                accordion trigger in `TrekFormContainer.jsx` and again
                inside `BasicInfoSection.jsx` via a `<CardHeader>` /
                `<CardTitle>` block.

Root Cause    : `BasicInfoSection.jsx` contained a `<CardHeader>` with
                a `<CardTitle>Basic Information</CardTitle>` inside the
                component's return. The parent `TrekFormContainer.jsx`
                already renders the section title in the accordion trigger.
                Both rendered simultaneously, causing the duplicate.

Files Changed :
  Frontend: arbo-trck-web/src/components/trek-form/BasicInfoSection.jsx

Line Numbers  :
  BasicInfoSection.jsx — Line 709–714: Removed <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
                         Added comment explaining the fix; changed <CardContent> to include pt-6

Fix Applied   :
  BEFORE:
    <Card>
      <CardHeader>
        <CardTitle>Basic Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
  AFTER:
    <Card>
      {/* BUG FIX: Removed duplicate "Basic Information" heading. */}
      <CardContent className="space-y-6 pt-6">

Comment Added :
  {/* BUG FIX: Removed duplicate "Basic Information" heading.
      The heading was being rendered twice — once in the parent
      container (TrekFormContainer accordion trigger) and once
      inside the BasicInfoSection component (CardHeader).
      Kept only one instance to avoid duplicate display. */}

Status        : ✅ Fixed
─────────────────────────────────────────────────────────────

─────────────────────────────────────────────────────────────
BUG #10 — "Dates & Pricing" Heading Displayed Twice
─────────────────────────────────────────────────────────────
Description   : The heading "Dates & Pricing" was appearing twice on
                the Trek Creation form — the same duplicate rendering
                issue as Bug #9 but in the DatesPricingSection component.

Root Cause    : `DatesPricingSection.jsx` contained a `<CardHeader>` with
                `<CardTitle>Dates & Pricing</CardTitle>` inside the
                component's return. The parent `TrekFormContainer.jsx`
                already renders the section title in the accordion trigger.

Files Changed :
  Frontend: arbo-trck-web/src/components/trek-form/DatesPricingSection.jsx

Line Numbers  :
  DatesPricingSection.jsx — Line 507–513: Removed <CardHeader><CardTitle>Dates & Pricing</CardTitle></CardHeader>
                            Added comment; changed <CardContent> to include pt-6

Fix Applied   :
  BEFORE:
    <Card>
      <CardHeader>
        <CardTitle>Dates & Pricing</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
  AFTER:
    <Card>
      {/* BUG FIX: Removed duplicate "Dates & Pricing" heading. */}
      <CardContent className="space-y-6 pt-6">

Comment Added :
  {/* BUG FIX: Removed duplicate "Dates & Pricing" heading.
      The heading was being rendered twice — once in the parent
      container (TrekFormContainer accordion trigger) and once
      inside the DatesPricingSection component (CardHeader).
      Kept only one instance to avoid duplicate display.
      Same fix pattern applied as the Basic Information
      duplicate heading bug fix. */}

Status        : ✅ Fixed
─────────────────────────────────────────────────────────────

─────────────────────────────────────────────────────────────
BUG #11 — No Bottom-Right Toast Notification for Mandatory Field Validation
─────────────────────────────────────────────────────────────
Description   : When the vendor submitted the Trek Creation form with
                missing required fields, there was no visible toast/popup
                notification to inform them of the validation failure.
                The form silently blocked submission with no user feedback.

Root Cause    : The `handleSubmitForReview()` function in `TrekFormContainer.jsx`
                called `toast.error()` with only a plain string message.
                The `<Sonner>` component in `sonner.jsx` had no position
                configured, defaulting to top-center instead of bottom-right.

Files Changed :
  Frontend: arbo-trck-web/src/components/trek-form/TrekFormContainer.jsx
  Frontend: arbo-trck-web/src/components/ui/sonner.jsx

Line Numbers  :
  TrekFormContainer.jsx — Line 406–425: Replaced plain toast.error() with rich toast
                          showing title, description with first missing field + count,
                          duration:5000, closeButton:true
  TrekFormContainer.jsx — Line 426–431: Added auto-scroll to first error element
  sonner.jsx            — Line 11–16: Added position="bottom-right" to <Sonner> component

Fix Applied   :
  BEFORE (TrekFormContainer.jsx):
    toast.error("Please fill in all required fields");
  AFTER:
    toast.error('Please fill in all required fields', {
      description: `${firstMessage} (+${remaining} more missing field${remaining > 1 ? 's' : ''})`,
      duration: 5000,
      closeButton: true,
    });

  BEFORE (sonner.jsx):
    <Sonner />
  AFTER:
    <Sonner position="bottom-right" />

Comment Added :
  // BUG FIX: Implemented bottom-right corner toast/popup
  // notification for mandatory field validation in the
  // Trek Creation form. When required/highlighted fields
  // are left empty, a red warning toast now appears at
  // the bottom-right corner listing the missing fields.
  // Toast auto-dismisses after 5 seconds and includes
  // a manual close button.

Status        : ✅ Fixed
─────────────────────────────────────────────────────────────

─────────────────────────────────────────────────────────────
BUG #12 — Trek Auto-Created While Creating Trek Captain
─────────────────────────────────────────────────────────────
Description   : When the vendor clicked "Create Captain" inside the
                Trek Creation form, the outer Trek Creation form was
                also being submitted simultaneously. This caused an
                unintended trek creation attempt in the background
                while the captain was being created.

Root Cause    : The Trek Captain creation form (`<form>` element) was
                rendered inside `BasicInfoSection.jsx`, which itself is
                rendered inside the outer trek creation `<form>` in
                `TrekFormContainer.jsx`. When the captain form's submit
                button (type="submit") was clicked, the browser's native
                form event bubbled up to the outer trek form's `onSubmit`
                handler, triggering both form submissions simultaneously.

Files Changed :
  Frontend: arbo-trck-web/src/components/trek-form/BasicInfoSection.jsx

Line Numbers  :
  BasicInfoSection.jsx — Line 1252–1265: Added e.stopPropagation() before
                         captainForm.handleSubmit(handleCreateCaptain)(e)
                         in the captain form's onSubmit handler

Fix Applied   :
  BEFORE:
    onSubmit={captainForm.handleSubmit(handleCreateCaptain)}
  AFTER:
    onSubmit={(e) => {
      e.stopPropagation(); // BUG FIX: Prevent event bubbling to outer trek form
      captainForm.handleSubmit(handleCreateCaptain)(e);
    }}

Comment Added :
  // BUG FIX: Isolated Trek Captain creation from Trek Creation.
  // BUG FIX: Added event isolation (stopPropagation /
  // preventDefault) to prevent the captain form submit event
  // from bubbling up to the outer trek creation form.
  // Trek creation now only happens when the vendor explicitly
  // submits the complete Trek Creation form.

Status        : ✅ Fixed
─────────────────────────────────────────────────────────────

─────────────────────────────────────────────────────────────
BUG #13 — View Details — Pricing Breakdown Incomplete
─────────────────────────────────────────────────────────────
Description   : The View Details dialog in the Vendor Portal TBR section
                showed no pricing breakdown. The Actual Price, Discount
                percentage or fixed amount, and Final Price were all
                missing from the View Details modal.

Root Cause    : The View Details dialog in `Treks.jsx` had no Pricing
                Breakdown section at all. The backend `getTrekById()`
                in `trekController.js` already returned all pricing fields
                via `trek.toJSON()` (which includes `base_price`,
                `has_discount`, `discount_type`, `discount_value`), but
                the frontend dialog never rendered them.

Files Changed :
  Frontend: arbo-trck-web/src/pages/vendor/Treks.jsx

Line Numbers  :
  Treks.jsx — Line 1676–1729: Added Pricing Breakdown card with three tiles:
              Actual Price, Discount (% or flat), Final Price (calculated frontend)
              using an IIFE that reads has_discount, discount_type, discount_value

Fix Applied   :
  BEFORE: No pricing breakdown section in View Details dialog
  AFTER : Added card with grid of 3 tiles:
          - Actual Price: ₹{actualPrice}
          - Discount: {discountDisplay} (e.g. "10%" or "₹500 (flat)" or "0%")
          - Final Price: ₹{finalPrice} (calculated: actualPrice - discount)

Comment Added :
  {/* BUG FIX: Updated View Details pricing section to display
      full pricing transparency in Trek Management View Details. */}
  // BUG FIX: Added Final Price calculation on frontend as
  // fallback: Final Price = Actual Price - (Actual Price
  // * discount% / 100) in case final_price is not returned
  // by the API response.

Status        : ✅ Fixed
─────────────────────────────────────────────────────────────

─────────────────────────────────────────────────────────────
BUG #14 — Trek Status Always Showing "Active" — Dynamic Status Not Implemented
─────────────────────────────────────────────────────────────
Description   : In the Vendor Portal TBR table and View Details modal,
                every trek's status badge was hardcoded to show "Active"
                or "Inactive" based only on available_slots > 0. This
                did not reflect the actual lifecycle state of the trek
                (Upcoming, Ongoing, Past, Future Trek, Pending).

Root Cause    : `batchController.js` computed status as a simple
                `available_slots > 0 ? "Active" : "Inactive"` ternary.
                `Treks.jsx` rendered a two-state Badge with no date-based
                logic. Neither used the batch's start_date/end_date to
                determine real lifecycle status.

Files Changed :
  Backend : arbo-trck-back/controllers/vendor/batchController.js
  Frontend: arbo-trck-web/src/pages/vendor/Treks.jsx

Line Numbers  :
  batchController.js — Line 424–450: Replaced ternary with date-based IIFE computing:
                       Past / Ongoing / Upcoming (≤30 days) / Future Trek (>30 days) / Pending
  Treks.jsx          — Line 1470–1490: TBR table badge replaced with colour-coded <span>:
                       Pending=amber, Upcoming=blue, Future Trek=purple, Ongoing=green, Past=grey
  Treks.jsx          — Line 1652–1670: View Details modal badge — same colour-coded logic

Fix Applied   :
  BEFORE (batchController.js):
    status: batch.available_slots > 0 ? "Active" : "Inactive"
  AFTER:
    status: (() => {
      const now = new Date();
      if (!batch.start_date) return "Pending";
      const start = new Date(batch.start_date);
      const end = new Date(batch.end_date || batch.start_date);
      if (end < now) return "Past";
      if (start <= now && end >= now) return "Ongoing";
      const daysUntil = Math.ceil((start - now) / (1000 * 60 * 60 * 24));
      return daysUntil <= 30 ? "Upcoming" : "Future Trek";
    })()

Comment Added :
  // BUG FIX: Replaced hardcoded "Active" status with dynamic trek status
  {/* BUG FIX: Replaced hardcoded "Active" status with dynamic colour-coded lifecycle status badge */}
  {/* BUG FIX: Replaced hardcoded "Active"/"Inactive" badge with dynamic colour-coded status in View Details */}

Status        : ✅ Fixed
─────────────────────────────────────────────────────────────

─────────────────────────────────────────────────────────────
BUG #15 — View Details — Discount/Fixed Amount, Day-wise Itinerary, and Multiple Images Not Displaying
─────────────────────────────────────────────────────────────
Description   : Three details were missing or incorrect in the Vendor
                Portal View Details page, despite being correctly saved
                in the database and visible in the Admin Portal:
                1. Only one image displayed instead of all uploaded images
                2. Day-wise itinerary completely absent from the dialog
                3. Discount/Fixed Amount display (addressed in Bug #13)

Root Cause    :
  Images    : The image block used `getBestTrekImage(selectedTrek.images)`
              which picks only the cover/first image. The full images array
              was never mapped over.
  Itinerary : The View Details dialog had no itinerary rendering section
              at all. The backend `getTrekById()` already returned
              `itinerary_items` in the response, but the frontend never
              rendered it.

Files Changed :
  Frontend: arbo-trck-web/src/pages/vendor/Treks.jsx

Line Numbers  :
  Treks.jsx — Line 1778–1810: Replaced single-image block with responsive
              2/3-column grid gallery mapping through selectedTrek.images[];
              each image shows "Cover" badge if img.is_cover is true
  Treks.jsx — Line 1896–1940: Added Day-wise Itinerary section after Exclusions
              and before Trek Stages; maps selectedTrek.itinerary_items[];
              shows Day number and bullet-listed activities per day

Fix Applied   :
  BEFORE (Images):
    <div className="relative h-64 rounded-lg overflow-hidden">
      <img src={getTrekImageUrl(getBestTrekImage(selectedTrek.images))} ... />
    </div>
  AFTER:
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {selectedTrek.images.map((img, index) => (
        <div key={index} className="relative h-40 rounded-lg overflow-hidden">
          <img src={getTrekImageUrl(img)} alt={`Trek image ${index + 1}`} ... />
          {img.is_cover && <span className="...">Cover</span>}
        </div>
      ))}
    </div>

  BEFORE (Itinerary): No itinerary section existed in the dialog
  AFTER:
    {selectedTrek.itinerary_items?.length > 0 && (
      <div>
        <h3>Day-wise Itinerary</h3>
        {selectedTrek.itinerary_items.map((item, index) => (
          <div key={index}>
            <h4>Day {index + 1}</h4>
            <ul>{item.activities.map(activity => <li>• {activity}</li>)}</ul>
          </div>
        ))}
      </div>
    )}

Comment Added :
  {/* BUG FIX: Fixed multiple images display in Vendor Portal
      View Details. Previously only the first image (images[0])
      was being rendered via getBestTrekImage(). Now maps through
      the full images array to display all uploaded trek images
      correctly in a responsive grid gallery. */}

  {/* BUG FIX: Added Day-wise Itinerary section to the Vendor
      Portal View Details page. The itinerary data was being
      saved correctly but was not being fetched or rendered
      in the Vendor Portal View Details component. Now loops
      through all itinerary days and displays Day number and
      activities in order. */}

Status        : ✅ Fixed
─────────────────────────────────────────────────────────────

---

## SUMMARY TABLE

| Bug # | Bug Title | Frontend Files Changed (Line #s) | Backend Files Changed (Line #s) | Status |
|-------|-----------|----------------------------------|----------------------------------|--------|
| #1 | Trek Creation Without Filling Accommodations | trekApiTransformer.js (136–139) | trekRoutes.js (295–303) | ✅ Fixed |
| #2 | Trek Duration Accepting 3-Digit Numbers | DatesPricingSection.jsx (392–410, 527–535), trekApiTransformer.js (230–233) | trekRoutes.js (114–120) | ✅ Fixed |
| #3 | Stages & Routes Accessible Without Completing Dates & Pricing | TrekFormContainer.jsx (315–335, 837) | — | ✅ Fixed |
| #4 | No Date Restriction in Stages & Routes Date Fields | TrekStagesSection.jsx (592–600, 688–695) | — | ✅ Fixed |
| #5 | Price Per Person — No 5-Digit Restriction | DatesPricingSection.jsx (372–390, 606–617), trekApiTransformer.js (221–228) | trekRoutes.js (130–138) | ✅ Fixed |
| #6 | Total Group Size — No 2-Digit Restriction | DatesPricingSection.jsx (411–428, 637–649), trekApiTransformer.js (212–219) | trekRoutes.js (141–148) | ✅ Fixed |
| #7 | Trek Creation Without Filling Inclusions & Exclusions | trekApiTransformer.js (193–207), InclusionsSection.jsx (905–912), TrekFormContainer.jsx (397–404) | trekRoutes.js (197–205) | ✅ Fixed |
| #8 | Red Star (*) Marked Fields Not Validated | trekApiTransformer.js (128–160), TrekFormContainer.jsx (397–432), BasicInfoSection.jsx (1226–1240), DatesPricingSection.jsx (899–910) | trekRoutes.js (78–100) | ✅ Fixed |
| #9 | "Basic Information" Heading Displayed Twice | BasicInfoSection.jsx (709–714) | — | ✅ Fixed |
| #10 | "Dates & Pricing" Heading Displayed Twice | DatesPricingSection.jsx (507–513) | — | ✅ Fixed |
| #11 | No Bottom-Right Toast for Validation Failures | TrekFormContainer.jsx (406–431), sonner.jsx (11–16) | — | ✅ Fixed |
| #12 | Trek Auto-Created While Creating Trek Captain | BasicInfoSection.jsx (1252–1265) | — | ✅ Fixed |
| #13 | View Details — Pricing Breakdown Incomplete | Treks.jsx (1676–1729) | — | ✅ Fixed |
| #14 | Trek Status Always Showing "Active" | Treks.jsx (1470–1490, 1652–1670) | batchController.js (424–450) | ✅ Fixed |
| #15 | View Details — Itinerary & Multiple Images Missing | Treks.jsx (1778–1810, 1896–1940) | — | ✅ Fixed |

---
*Report generated: March 23, 2026 — Fixed By: Madhavi*
