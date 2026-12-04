package com.bbbjam.feature.pastjams.restore

import androidx.compose.foundation.layout.Column
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import com.bbbjam.core.ui.theme.BluesJamTheme
import com.bbbjam.feature.pastjams.R

@Composable
internal fun ReactivateJamControl(model: ReactivateJamUiModel) {
    val colors = BluesJamTheme.colors
    Column {
        if (model.failed) {
            Text(
                stringResource(R.string.restore_jam_failed),
                color = colors.error,
                modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
            )
        }
        TextButton(
            onClick = { model.events(ReactivateJamUiModel.Event.Request) },
            enabled = model.enabled,
            colors = ButtonDefaults.textButtonColors(
                contentColor = colors.text,
                disabledContentColor = colors.textMuted,
            ),
        ) {
            Text(stringResource(if (model.sending) R.string.restore_jam_sending else R.string.restore_jam_action))
        }
    }
    if (model.confirming) {
        AlertDialog(
            onDismissRequest = { model.events(ReactivateJamUiModel.Event.Cancel) },
            containerColor = colors.surfaceRaised,
            titleContentColor = colors.text,
            textContentColor = colors.textMuted,
            title = { Text(stringResource(R.string.restore_jam_prompt)) },
            text = { Text(stringResource(R.string.restore_jam_body)) },
            confirmButton = {
                DialogButton(R.string.restore_jam_action) { model.events(ReactivateJamUiModel.Event.Confirm) }
            },
            dismissButton = {
                DialogButton(R.string.restore_jam_cancel) { model.events(ReactivateJamUiModel.Event.Cancel) }
            },
        )
    }
}

@Composable
private fun DialogButton(label: Int, onClick: () -> Unit) {
    TextButton(
        onClick = onClick,
        colors = ButtonDefaults.textButtonColors(contentColor = BluesJamTheme.colors.text),
    ) { Text(stringResource(label)) }
}
