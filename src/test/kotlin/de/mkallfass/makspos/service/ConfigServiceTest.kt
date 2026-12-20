package de.mkallfass.makspos.service

import de.mkallfass.makspos.domain.ProductLayout
import io.quarkus.test.junit.QuarkusTest
import jakarta.inject.Inject
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Test
import java.util.ListResourceBundle
import java.util.ResourceBundle

/**
 * The `productLayout` key is optional, so a config file written before the grid existed has to
 * keep working. The cases below hand the service a bundle of their own instead of going through
 * the data directory, which can only hold one layout at a time.
 */
@QuarkusTest
class ConfigServiceTest {

    @Inject
    lateinit var configService: ConfigService

    private fun bundle(vararg entries: Pair<String, String>): ResourceBundle =
        object : ListResourceBundle() {
            override fun getContents(): Array<Array<Any>> =
                entries.map { arrayOf<Any>(it.first, it.second) }.toTypedArray()
        }

    @Test
    fun readsTheConfiguredLayout() {
        assertEquals(ProductLayout.LIST, configService.readProductLayout(bundle("productLayout" to "list")))
        assertEquals(ProductLayout.GRID, configService.readProductLayout(bundle("productLayout" to "grid")))
    }

    @Test
    fun ignoresCaseAndSurroundingBlanks() {
        assertEquals(ProductLayout.LIST, configService.readProductLayout(bundle("productLayout" to " List ")))
    }

    @Test
    fun fallsBackToTheGridWhenTheKeyIsMissing() {
        assertEquals(ProductLayout.DEFAULT, configService.readProductLayout(bundle("currency" to "EUR")))
    }

    @Test
    fun fallsBackToTheGridWhenTheValueNamesNoKnownLayout() {
        assertEquals(ProductLayout.DEFAULT, configService.readProductLayout(bundle("productLayout" to "tiles")))
        assertEquals(ProductLayout.DEFAULT, configService.readProductLayout(bundle("productLayout" to "")))
    }
}
