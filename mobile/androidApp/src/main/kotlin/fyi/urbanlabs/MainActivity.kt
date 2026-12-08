package fyi.urbanlabs

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.lifecycle.viewmodel.compose.viewModel
import fyi.urbanlabs.ui.CatalogViewModel
import fyi.urbanlabs.ui.Screen

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        val api = (application as UrbanLabsApplication).api

        setContent {
            val viewModel = viewModel { CatalogViewModel(api::cities, api::cityCatalog) }
            val screen by viewModel.screen.collectAsState()
            // On the city list, back leaves the app as usual.
            BackHandler(enabled = screen != Screen.Cities) { viewModel.back() }
            App(viewModel)
        }
    }
}
