package de.mkallfass.makspos.domain

import com.fasterxml.jackson.annotation.JsonValue
import org.eclipse.microprofile.openapi.annotations.media.Schema

/**
 * How the order form renders the product catalogue.
 *
 * A till is operated by touch, so [GRID] is the default. [LIST] keeps the table with one
 * spinner per row, which is the faster layout where the till is driven with a mouse or a
 * keyboard. The value is read from the `productLayout` key of `<data>/config.properties`.
 */
@Schema(
    name = "ProductLayout",
    description = "Layout of the product catalogue on the order form",
    enumeration = ["grid", "list"]
)
enum class ProductLayout(@get:JsonValue val value: String) {

    /** One tile per product, a tap anywhere on the tile adds one. */
    GRID("grid"),

    /** A table with one row and one quantity spinner per product. */
    LIST("list");

    companion object {

        /** What a config without a usable `productLayout` key falls back to. */
        val DEFAULT = GRID

        /** The layout named by [value], ignoring case and surrounding blanks, or `null`. */
        fun of(value: String?): ProductLayout? {
            val name = value?.trim() ?: return null
            return entries.firstOrNull { it.value.equals(name, ignoreCase = true) }
        }
    }
}
