/*
 * Our own TypeScript implementation of java.math.RoundingMode, for sweethome3djs-ts (libraries wave, plan 1, Task 6; docs/FORK.md).
 * References: OpenJDK 21's java.math.RoundingMode and BigDecimal, whose results tests/unit/fixtures/decimal/ holds.
 */
namespace java {
    export namespace math {
        /**
         * The rounding modes of java.math.RoundingMode the editor uses: <code>HALF_UP</code>, which rounds to the nearest neighbour and
         * rounds up when both are equally near (<code>BigDecimal.setScale(scale, RoundingMode.HALF_UP)</code> of a price's VAT and of a
         * price in its currency's fraction digits).
         */
        export enum RoundingMode {
            HALF_UP
        }
    }
}
