# FranklinWH

Integración de Gladys para baterías domésticas FranklinWH (aGate): carga, solar, red y consumo, leídos desde la nube de FranklinWH.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **FranklinWH** y pulse **Instalar**.
3. Espere a que arranque el contenedor.

## Configuración

Abra la pestaña **Configuración** e introduzca el correo y la contraseña de su cuenta de la app FranklinWH, y guarde. **Probar la conexión** los comprueba. Opcional: un ID de pasarela (vacío = todas), el umbral de batería baja (20 % por defecto) y el intervalo de actualización (300 s por defecto, mínimo 60 s). El acceso es **solo por la nube**: el aGate no tiene API local.

## Uso

Abra la pestaña **Descubrimiento** y añada la pasarela. Cada aGate ofrece: nivel de batería (%), potencia de carga y descarga, producción solar, importación y exportación de red y consumo de la casa (kW).

## Escenas y paneles

**Disparadores**: _Batería baja_ (el nivel baja una vez al umbral configurado) y _Modo de funcionamiento cambiado_ (por franjas, autoconsumo, respaldo de emergencia). **Acción**: _Actualizar datos de la batería_ lee la nube al instante y devuelve nivel, modo, potencia de la casa y solar. **Widget**: _Estado de la batería_ muestra en directo el nivel, la casa y lo solar, el modo y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-franklinwh/issues). Su contraseña solo se envía a la nube de FranklinWH y nunca se escribe en los logs.
