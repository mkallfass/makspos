package de.mkallfass.makspos.rest.endpoint

import io.quarkus.test.junit.QuarkusTest
import io.restassured.RestAssured.given
import org.hamcrest.CoreMatchers.`is`
import org.junit.jupiter.api.Test

@QuarkusTest
class ConfigTest {
    @Test
    fun testConfigEndpoint() {
        // @formatter:off
        given()
        .`when`()
            .get("/api/config")
        .then()
            .statusCode(200)
            .body("currency", `is`("EUR"))
            .body("paymentPresets.size()", `is`(3))
            .body("labels.'cart.title'", `is`("Cart"))
        // @formatter:on
    }

    /**
     * The layout is read from the config bundle, not wired into the code: the test fixture asks
     * for the table, so that is what the endpoint has to report.
     */
    @Test
    fun testConfigEndpointReportsConfiguredProductLayout() {
        // @formatter:off
        given()
        .`when`()
            .get("/api/config")
        .then()
            .statusCode(200)
            .body("productLayout", `is`("list"))
        // @formatter:on
    }
}
