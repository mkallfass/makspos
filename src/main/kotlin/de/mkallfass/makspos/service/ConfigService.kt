package de.mkallfass.makspos.service

import de.mkallfass.makspos.domain.Config
import de.mkallfass.makspos.domain.ProductLayout
import io.quarkus.logging.Log
import jakarta.enterprise.context.ApplicationScoped
import jakarta.inject.Inject
import jakarta.json.Json
import java.io.StringReader
import java.util.*

@ApplicationScoped
class ConfigService {
    private val LABEL_PREFIX = "label."
    private val CURRENCY_KEY = "currency"
    private val PAYMENT_PRESETS_KEY = "paymentPresets"
    private val PRODUCT_LAYOUT_KEY = "productLayout"

    @Inject
    lateinit var configRepository: ConfigRepository

    fun getConfig(locale: Locale): Config {
        Log.info("Get Config for locale: $locale")
        val bundle = configRepository.getConfigBundle(locale)

        val currency = bundle.getString(CURRENCY_KEY)
        val paymentPresets = convertJsonToNumberList(bundle.getString(PAYMENT_PRESETS_KEY))
        val labels = LinkedHashMap<String, String>()
        for (key in bundle.keys) {
            if (key.startsWith(LABEL_PREFIX)) {
                labels[key.removePrefix(LABEL_PREFIX)] = bundle.getString(key)
            }
        }
        return Config(
            currency = currency,
            paymentPresets = paymentPresets,
            productLayout = readProductLayout(bundle),
            labels = labels
        )
    }

    /**
     * The layout the order form renders the product catalogue in.
     *
     * The key is optional: a config file written before the grid existed simply has none, and
     * a till that never asked for the table does not need one either. Both cases — and a value
     * that names no known layout — fall back to [ProductLayout.DEFAULT] instead of failing the
     * whole config request over a single line.
     */
    fun readProductLayout(bundle: ResourceBundle): ProductLayout {
        if (!bundle.containsKey(PRODUCT_LAYOUT_KEY)) {
            return ProductLayout.DEFAULT
        }
        val configured = bundle.getString(PRODUCT_LAYOUT_KEY)
        val layout = ProductLayout.of(configured)
        if (layout == null) {
            Log.warn(
                "Unknown $PRODUCT_LAYOUT_KEY '$configured', using '${ProductLayout.DEFAULT.value}' instead. " +
                    "Known layouts: " + ProductLayout.entries.joinToString { it.value }
            )
            return ProductLayout.DEFAULT
        }
        return layout
    }

    fun getConfig(language: String?): Config {
        Log.info("Get Config for language: $language")
        var locale = Locale.getDefault()
        if (language != null) {
            locale = Locale.forLanguageTag(Locale.LanguageRange.parse(language)[0].toString())
        }
        return getConfig(locale)
    }

    private fun convertJsonToNumberList(input: String): List<Number> {
        val reader = Json.createReader(StringReader(input))
        val array = reader.readArray()
        val list = mutableListOf<Number>()
        for (element in array) {
            list.add(element.toString().toDouble())
        }
        return list
    }
}