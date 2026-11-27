package com.hussein.argosatlas

import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

data class WebUiState(
    val progress: Int = 0,
    val isLoading: Boolean = true,
    val hasError: Boolean = false,
)

class WebViewModel : ViewModel() {

    private val _uiState = MutableStateFlow(WebUiState())
    val uiState: StateFlow<WebUiState> = _uiState.asStateFlow()

    fun onPageStarted() {
        _uiState.update { it.copy(isLoading = true, hasError = false) }
    }

    fun onProgress(progress: Int) {
        _uiState.update { it.copy(progress = progress, isLoading = progress < 100) }
    }

    fun onError() {
        _uiState.update { it.copy(hasError = true, isLoading = false) }
    }
}
