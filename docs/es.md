# Pocket Casts

Cuenta de Pocket Casts: número de episodios de podcast sin reproducir.

## Instalación

1. En Gladys, abre **Integraciones** y luego la tienda de integraciones externas.
2. Busca **Pocket Casts** y haz clic en **Instalar**.
3. Espera a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abre la pestaña **Configuración** e introduce el **correo** y la **contraseña** de tu cuenta de Pocket Casts (la contraseña se guarda como secreto y nunca se registra) y, si quieres, el intervalo de actualización (10 minutos por defecto). El botón **Probar la cuenta** los comprueba. La integración solo necesita Internet (nube): consulta los servidores de Pocket Casts.

## Uso

Descubre el dispositivo **Pocket Casts**: expone el número de **episodios sin reproducir** (novedades aún no reproducidas) y de **episodios en curso**.

## Escenas y paneles

- **Disparador** _Nuevos episodios_: se activa cuando sube el número de episodios sin reproducir. Variables: `unplayed`, `new_count`, `latest_title`, `latest_podcast`.
- **Acción** _Actualizar Pocket Casts_: lee la cuenta al instante y devuelve `unplayed` e `in_progress`.
- **Widget** _Podcasts_: ambos contadores y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunta en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abre una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-pocket-casts/issues). Pocket Casts no tiene API pública oficial: la integración usa la API del reproductor web, como Home Assistant.
