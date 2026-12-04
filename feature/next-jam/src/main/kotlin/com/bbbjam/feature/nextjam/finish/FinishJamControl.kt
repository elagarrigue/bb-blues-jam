package com.bbbjam.feature.nextjam.finish

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.LocalMinimumInteractiveComponentSize
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import com.bbbjam.core.ui.theme.BluesJamTheme
import com.bbbjam.feature.nextjam.R

@Composable
internal fun FinishJamControl(model: FinishJamUiModel) {
    val colors = BluesJamTheme.colors
    Column {
        if (model.failed) {
            Text(
                stringResource(R.string.finish_jam_failed),
                color = colors.error,
                modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
            )
        }
        Button(
            onClick = { model.events(FinishJamUiModel.Event.Request) },
            enabled = !model.sending,
            colors = ButtonDefaults.buttonColors(
                containerColor = colors.surfaceRaised,
                contentColor = colors.text,
                disabledContainerColor = colors.surface,
                disabledContentColor = colors.textMuted,
            ),
            shape = BluesJamTheme.shapes.md,
            modifier = Modifier.fillMaxWidth().heightIn(min = LocalMinimumInteractiveComponentSize.current),
        ) {
            Text(stringResource(if (model.sending) R.string.finish_jam_sending else R.string.finish_jam_action))
        }
    }
    if (model.confirming) {
        AlertDialog(
            onDismissRequest = { model.events(FinishJamUiModel.Event.Cancel) },
            containerColor = colors.surfaceRaised,
            titleContentColor = colors.text,
            textContentColor = colors.textMuted,
            title = { Text(stringResource(R.string.finish_jam_prompt)) },
            text = { Text(stringResource(R.string.finish_jam_body)) },
            confirmButton = {
                FinishDialogButton(R.string.finish_jam_action) { model.events(FinishJamUiModel.Event.Confirm) }
            },
            dismissButton = {
                FinishDialogButton(R.string.finish_jam_cancel) { model.events(FinishJamUiModel.Event.Cancel) }
            },
        )
    }
}

@Composable
private fun FinishDialogButton(label: Int, onClick: () -> Unit) {
    TextButton(
        onClick = onClick,
        colors = ButtonDefaults.textButtonColors(contentColor = BluesJamTheme.colors.text),
        modifier = Modifier.heightIn(min = LocalMinimumInteractiveComponentSize.current),
    ) { Text(stringResource(label)) }
}
