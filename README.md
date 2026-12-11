# Yene Birr 3.1 (የኔ ብር)

Ethiopian calendar personal finance tracker. Vanilla JS + Vite + Capacitor.

## 3.1 changes
- **Ledger filters**: All / Expenses / Income / Transfers with counts, period chips (All time / This month / Last month), summary cards per filter. Tap an account card to see its own history with a running balance (transfers into the account now show up too). The gear icon on the card edits the account.
- **Weekly analysis**: weeks now run Monday to Sunday. This week vs last week bars, same-days or full-week comparison, stats, money in/out, category movers, 8-week trend, tap a day for details.
- **Month vs month**: four methods (Same dates / Whole month / Per day / Projected), cumulative chart you can drag, comparison table, category movers, 6-month trend, insights.
- **Category overview**: tapping a category first shows a summary (bills, daily average, average/median, biggest and smallest bill, busiest weekday...), grouping by note / account / weekday / size, a day-by-day chart, then the bills list with sort and filters.
- Home "spending pattern" now compares Monday-to-today with the same days of last week.

## Layout
- `src/main.js` app, state and screens
- `src/features.js` the four features above (ledger, weekly, month compare, category overview)
- `.github/workflows/build-apk.yml` builds the debug APK

## Build APK
Push to GitHub, open Actions, run **Build Android APK**, download the `yenebirr-debug-apk` artifact.

One-upload option: keep only `.github/workflows/build-apk.yml` and `yenebirr.zip` (this project zipped, files at the top level) in the repo. The workflow unpacks the zip and builds it.
