package app.screeb.plugin_screeb

import app.screeb.sdk.Screeb
import io.flutter.plugin.common.MethodCall
import io.flutter.plugin.common.MethodChannel
import io.mockk.Runs
import io.mockk.every
import io.mockk.just
import io.mockk.mockk
import io.mockk.mockkObject
import io.mockk.unmockkAll
import io.mockk.verify
import org.junit.After
import org.junit.Before
import org.junit.Test

class PluginScreebPluginTest {
    @Before
    fun setUp() {
        mockkObject(Screeb)
        every { Screeb.pluginInit(any(), any(), any(), any(), any(), any()) } just Runs
    }

    @After
    fun tearDown() {
        unmockkAll()
    }

    // The tag refuses init when it gets a hooks object without a version,
    // so "no hooks" must reach the native SDK as null, never as an empty map.
    @Test
    fun initSdkWithoutHooksPassesNoHooksToTheNativeSdk() {
        val call = MethodCall("initSdk", arrayListOf("channel-id", null, null, null, null, null))

        PluginScreebPlugin().onMethodCall(call, mockk<MethodChannel.Result>(relaxed = true))

        verify { Screeb.pluginInit("channel-id", null, null, null, null, null) }
    }
}
