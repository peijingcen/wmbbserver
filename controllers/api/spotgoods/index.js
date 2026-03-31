'use strict';

var wmbbuserModel = require('../../../models/wmbbusers.js');
var spotgoodsModel = require('../../../models/spotgoods.js');
var weixin = require('../../../models/weixin.js');
var fs = require('fs');
var request = require('request');
var moment = require('moment');
var nodemailer = require('nodemailer');

var transporter = nodemailer.createTransport({
	host: 'smtp.mxhichina.com',
	port: 465,
	secure: true,
	auth: {
		user: 'wmbb@wumaobang.com',
		pass: '73-Vk9ff'
	}
});

var SendNodetoMail = function(email,spotgoods,theme) {
    var mailOptions = {
		from: '帮帮信息中心 <wmbb@wumaobang.com>',
		to: email, 
		subject: '编号[' +spotgoods + ']已成交 ',
		text: '编号' +spotgoods + '已成交',
		html: '<!DOCTYPE html><html><head><meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>' +
		'<title>EMAIL</title><meta name="KEYWords" content="帮帮物贸"><meta name="description" content="帮帮物贸">' +
		'<style type="text/css">body,h1,h2,hr,p{margin:0;padding:0;} body{overflow-x:hidden;overflow-y:auto;' +
		'font-family:"Helvetica Neue","Microsoft YaHei","微软雅黑";} .main{width:760px;height:600px;background-' +
		'color:#2FA1D7;margin:20px auto;} .top{position:relative;height:100px;} .top img{width:50;height:50px;' +
		'position:absolute;top:30px;left:50px;} .top h2{height:30px;position:absolute;top:45px;right:100px;' +
		'font-weight:bolder;} .mid{width:500px;height:200px;margin:0 auto;border-radius:20px;background:#000;' +
		'background:linear-gradient(to bottom,#AEEAFF 0%,#fff 35%);filter:progid:DXImageTransform.Microsoft.' +
		'gradient(startColorstr=\'#AEEAFF\', endColorstr=\'#ffffff\',GradientType=0);padding:110px;font-size:' +
		'16px;letter-spacing:3px;line-height:30px;} :root .mid{filter:none;} .mid p{text-indent:2em;} .mid ' +
		'span{color:red;} .mid strong{color:#5B98AB;width:150px;} .mid hr{margin:50px 0 20px 0;} .mid a{color:' +
		'#000000;}</style></head><body><div class="main"><div class="top"><img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAmCAMAAACBKikvAAAACXBIWXMAAAsTAAALEwEAmpwYAAA57GlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4KPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iQWRvYmUgWE1QIENvcmUgNS41LWMwMjEgNzkuMTU1NzcyLCAyMDE0LzAxLzEzLTE5OjQ0OjAwICAgICAgICAiPgogICA8cmRmOlJERiB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiPgogICAgICA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIgogICAgICAgICAgICB4bWxuczp4bXA9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8iCiAgICAgICAgICAgIHhtbG5zOmRjPSJodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyIKICAgICAgICAgICAgeG1sbnM6cGhvdG9zaG9wPSJodHRwOi8vbnMuYWRvYmUuY29tL3Bob3Rvc2hvcC8xLjAvIgogICAgICAgICAgICB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIKICAgICAgICAgICAgeG1sbnM6c3RFdnQ9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZUV2ZW50IyIKICAgICAgICAgICAgeG1sbnM6dGlmZj0iaHR0cDovL25zLmFkb2JlLmNvbS90aWZmLzEuMC8iCiAgICAgICAgICAgIHhtbG5zOmV4aWY9Imh0dHA6Ly9ucy5hZG9iZS5jb20vZXhpZi8xLjAvIj4KICAgICAgICAgPHhtcDpDcmVhdG9yVG9vbD5BZG9iZSBQaG90b3Nob3AgQ0MgMjAxNCAoV2luZG93cyk8L3htcDpDcmVhdG9yVG9vbD4KICAgICAgICAgPHhtcDpDcmVhdGVEYXRlPjIwMjItMDEtMThUMTQ6MDI6MzYrMDg6MDA8L3htcDpDcmVhdGVEYXRlPgogICAgICAgICA8eG1wOk1vZGlmeURhdGU+MjAyMi0wNS0xM1QxNTo1NDoyNyswODowMDwveG1wOk1vZGlmeURhdGU+CiAgICAgICAgIDx4bXA6TWV0YWRhdGFEYXRlPjIwMjItMDUtMTNUMTU6NTQ6MjcrMDg6MDA8L3htcDpNZXRhZGF0YURhdGU+CiAgICAgICAgIDxkYzpmb3JtYXQ+aW1hZ2UvcG5nPC9kYzpmb3JtYXQ+CiAgICAgICAgIDxwaG90b3Nob3A6Q29sb3JNb2RlPjI8L3Bob3Rvc2hvcDpDb2xvck1vZGU+CiAgICAgICAgIDx4bXBNTTpJbnN0YW5jZUlEPnhtcC5paWQ6ZDQwNTEyMmUtNWI3MC1jNTQ5LWE2YTItNmJlYjNiYWFkYmFhPC94bXBNTTpJbnN0YW5jZUlEPgogICAgICAgICA8eG1wTU06RG9jdW1lbnRJRD5hZG9iZTpkb2NpZDpwaG90b3Nob3A6ZDI0OTM5MDQtZDI5MS0xMWVjLWI4NDYtYjY0ZTgwODBhMTQ3PC94bXBNTTpEb2N1bWVudElEPgogICAgICAgICA8eG1wTU06T3JpZ2luYWxEb2N1bWVudElEPnhtcC5kaWQ6YjA0OTBjM2ItMDI1Yi0yYTQ1LThmYzUtNzBkZWMxYzU5ZmQxPC94bXBNTTpPcmlnaW5hbERvY3VtZW50SUQ+CiAgICAgICAgIDx4bXBNTTpIaXN0b3J5PgogICAgICAgICAgICA8cmRmOlNlcT4KICAgICAgICAgICAgICAgPHJkZjpsaSByZGY6cGFyc2VUeXBlPSJSZXNvdXJjZSI+CiAgICAgICAgICAgICAgICAgIDxzdEV2dDphY3Rpb24+Y3JlYXRlZDwvc3RFdnQ6YWN0aW9uPgogICAgICAgICAgICAgICAgICA8c3RFdnQ6aW5zdGFuY2VJRD54bXAuaWlkOmIwNDkwYzNiLTAyNWItMmE0NS04ZmM1LTcwZGVjMWM1OWZkMTwvc3RFdnQ6aW5zdGFuY2VJRD4KICAgICAgICAgICAgICAgICAgPHN0RXZ0OndoZW4+MjAyMi0wMS0xOFQxNDowMjozNiswODowMDwvc3RFdnQ6d2hlbj4KICAgICAgICAgICAgICAgICAgPHN0RXZ0OnNvZnR3YXJlQWdlbnQ+QWRvYmUgUGhvdG9zaG9wIENDIDIwMTQgKFdpbmRvd3MpPC9zdEV2dDpzb2Z0d2FyZUFnZW50PgogICAgICAgICAgICAgICA8L3JkZjpsaT4KICAgICAgICAgICAgICAgPHJkZjpsaSByZGY6cGFyc2VUeXBlPSJSZXNvdXJjZSI+CiAgICAgICAgICAgICAgICAgIDxzdEV2dDphY3Rpb24+c2F2ZWQ8L3N0RXZ0OmFjdGlvbj4KICAgICAgICAgICAgICAgICAgPHN0RXZ0Omluc3RhbmNlSUQ+eG1wLmlpZDpkNDA1MTIyZS01YjcwLWM1NDktYTZhMi02YmViM2JhYWRiYWE8L3N0RXZ0Omluc3RhbmNlSUQ+CiAgICAgICAgICAgICAgICAgIDxzdEV2dDp3aGVuPjIwMjItMDUtMTNUMTU6NTQ6MjcrMDg6MDA8L3N0RXZ0OndoZW4+CiAgICAgICAgICAgICAgICAgIDxzdEV2dDpzb2Z0d2FyZUFnZW50PkFkb2JlIFBob3Rvc2hvcCBDQyAyMDE0IChXaW5kb3dzKTwvc3RFdnQ6c29mdHdhcmVBZ2VudD4KICAgICAgICAgICAgICAgICAgPHN0RXZ0OmNoYW5nZWQ+Lzwvc3RFdnQ6Y2hhbmdlZD4KICAgICAgICAgICAgICAgPC9yZGY6bGk+CiAgICAgICAgICAgIDwvcmRmOlNlcT4KICAgICAgICAgPC94bXBNTTpIaXN0b3J5PgogICAgICAgICA8dGlmZjpPcmllbnRhdGlvbj4xPC90aWZmOk9yaWVudGF0aW9uPgogICAgICAgICA8dGlmZjpYUmVzb2x1dGlvbj43MjAwMDAvMTAwMDA8L3RpZmY6WFJlc29sdXRpb24+CiAgICAgICAgIDx0aWZmOllSZXNvbHV0aW9uPjcyMDAwMC8xMDAwMDwvdGlmZjpZUmVzb2x1dGlvbj4KICAgICAgICAgPHRpZmY6UmVzb2x1dGlvblVuaXQ+MjwvdGlmZjpSZXNvbHV0aW9uVW5pdD4KICAgICAgICAgPGV4aWY6Q29sb3JTcGFjZT42NTUzNTwvZXhpZjpDb2xvclNwYWNlPgogICAgICAgICA8ZXhpZjpQaXhlbFhEaW1lbnNpb24+NDA8L2V4aWY6UGl4ZWxYRGltZW5zaW9uPgogICAgICAgICA8ZXhpZjpQaXhlbFlEaW1lbnNpb24+Mzg8L2V4aWY6UGl4ZWxZRGltZW5zaW9uPgogICAgICA8L3JkZjpEZXNjcmlwdGlvbj4KICAgPC9yZGY6UkRGPgo8L3g6eG1wbWV0YT4KICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAKPD94cGFja2V0IGVuZD0idyI/Pl4tSp0AAAAgY0hSTQAAeiUAAICDAAD5/wAAgOkAAHUwAADqYAAAOpgAABdvkl/FRgAAAwBQTFRF////ABPx/xQMACL4/xYO/yAKABDw/xYMBgYGABfzABbxACb6ABn1AB/4AAruABz1/v7+ADL/ACn7ABv3ADf/ACv9ADz/AEL/AC/9C4X/Do//Bmj/AU7/AA7tBFn//x4I+fv+AUj///X0//v7A1P/Cnz/Epj/B3H/E6D/CHb/HrX//xgR/yUc5OTk/+3tF6n//zYs/y0j8vn//29oBF///x0W/2BZ/9XT/+bk/z83/8vI/97c4e7//7+8/1RM/7OvBWT/8PX9Hh4e/353JiYm/0g9/52YzNb//6ejacr//4mEOsL/Kioqk9n/7+/v/5ON2eH/t+X//yUQ6u7/MEX20dHR0e7/s9T/Gzb3xcXF/01FM6H/3t7esMD+FiXxFhYWcH75jqf+2dnZPbH/p7H8m5ubaK3/v8b9UIz/qampjJf6EBAQR1j2P2//CGL/ZGRkc4/+IHL/ODg4E0r/kb3/ioqK6Ojourq6WXH7VVVVJ4j/MFb+CgoKsrKyLy8vI1//PT09Xmj1cnJyQ0NDMzMzfX19SUlJTU1NQEBAeHh4VURDkklIqavT8erqWkZGj4+PkJCQkZGRkpKSk5OTlJSUlZWVlpaWl5eXmJiYmZmZmpqam5ubnJycnZ2dnp6en5+foKCgoaGhoqKio6OjpKSkpaWlpqamp6enqKioqampqqqqq6urrKysra2trq6ur6+vsLCwsbGxsrKys7OztLS0tbW1tra2t7e3uLi4ubm5urq6u7u7vLy8vb29vr6+v7+/wMDAwcHBwsLCw8PDxMTExcXFxsbGx8fHyMjIycnJysrKy8vLzMzMzc3Nzs7Oz8/P0NDQ0dHR0tLS09PT1NTU1dXV1tbW19fX2NjY2dnZ2tra29vb3Nzc3d3d3t7e39/f4ODg4eHh4uLi4+Pj5OTk5eXl5ubm5+fn6Ojo6enp6urq6+vr7Ozs7e3t7u7u7+/v8PDw8fHx8vLy8/Pz9PT09fX19vb29/f3+Pj4+fn5+vr6+/v7/Pz8/f39/v7+////VwVeQwAAAk9JREFUeNrUlNtPE0EUxr/upd9htna2tbSldAFbWsql1RUMcrNG4q14A4IVXUxECETxhYREYnwj/t0+TIuIrcY3PdmH/c7+zpnMN2cH+NdiybKccP5P1CpJgmjCn30w+zvKcUgsGn2nD0eHFlkqkwybJQCNfiCbcEgS0/CBBsJLQHmhU+qQBlwy+hEA4GAMALBChwDKpFmZ/iId02pHqVg8CJJJwAfpOGiQJK3pGYQkLQK+Z2udUCoeD4LgCHRQnif5mmSp5dwiOe3jSyqfTnv21S6YBHC/TItcQEjHIkMfn4q5bCaVT3uet7fp+yoWD4JlgARmabFFhhibGL47Ml58d2GXL1QsHgQAHDZIsoXlwlClcviLX0rF4gEAsAUAtVr18blTbsld6oqEUrG4eV2fmjovd1c2XLircN1OQieUivU4F9d1Xbjuc4x2OJ1QqtcBjjbCRbgbo7gBALD7gjOYB5q3y0YZwy8hY5sv19vtdvvhpm8Se4Npz9Y6kfwJu/m+Vi0UhiqTxseu4fYVrZO9p8w/NGDWgFonlN359HRt6nqtVq0WCm/a53guk8oPeratdUKNX262PFSZnBieGykWO4nPnaFY77n23EjxWi6bSXX1gVJr/X6vg1w2k8oPpi/mPvSDs/m059m2Hni1t3NkhqJ/7NhaDyj19u+vD5EzERHBtnQCEDmFiHmkC94TyLdTAb5CEIn4ghMxiJxc4CACwRPZPQYEkDM5hnwUgWmIH6TUo3q5XgcQ1be265G/H0WIou36LrbwbN/HfxPfBwB8+ELcQ5g48AAAAABJRU5ErkJggg==" /></div><div class="mid">' +
		'<div>欢迎您使用帮帮物贸</div><hr/>' +
		'<div><div>编号[' +spotgoods + ']主题['+theme+']已成交</div></div>' +      
		'</div></div></body></html>'	              
    };
    transporter.sendMail(mailOptions);
}

var SendtoWeChat = function(wxtoken,type,Id, stat,resCompAlia, rescompName, reqCompAlia, reqcompName, creatTime, theme) {
	var resObj;
	console.log('SendtoWeChat');
	var params = {};
	if(stat == 10 && type == 'F') { //
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=Spot&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "[平台通知]",
					"color": "#173177"
				},
				"keyword2": {
					"value": "",
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
			}
		};
	}
	
	if(stat == 10 && type == 'S') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=Spot&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "[平台通知]",
					"color": "#173177"
				},
				"keyword2": {
					"value": "",
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
			}
		};
	}

	weixin.SendtoWeChat(params,function(err, resp, body) {
		if(!err && body) {
			resObj = JSON.parse(body);
			console.log(resObj);
		}
	})
};

var MIMEType = {
	"application/x-zip-compressed": "zip",
	"application/javascript": "js",
	"application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
	"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
	"application/pdf": "pdf",
	"text/css": "css",
	"text/plain": "txt",
	"text/html": "html",
	"text/xml": "xml",
	"image/jpeg": "jpeg",
	"image/png": "png",
	"image/gif": "gif",
	"image/svg+xml": "svg"
};

module.exports = function (router) {
	//列表S
	router.get('/', function(req, res) {
		spotgoodsModel.getspotgoodsCount(function(err, resultCount) {
			if (!err) {
				spotgoodsModel.getspotgoods(req.query.rowCount, req.query.pageIndex, req.query.user, function(err, result) {
					res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
					',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"操作异常。"}');
			}
		});
	});

	//详情
	router.get('/Detail/:spotgoods/', function(req, res) {
		var filename, imgData, arr, mime, base64Data, dataBuffer;
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, userInfo) {
			console.log('result='+result);
			if (result) {
				spotgoodsModel.getspotgoodsDetail(req.params.spotgoods, userInfo.user, function(err, goodresult) { 
					if (!err) {
						spotgoodsModel.getspotgoodsitem(req.params.spotgoods,  function(err, result) {
							result.forEach(item => {
								console.log('spotgoodsitem='+item.spotgoodsitem); // 打印每个数组元素（对象）
								imgData = item.picstr;
								if (imgData != null && imgData.length > 0) {
									arr = imgData.split(',');
									mime = arr[0].match(/:(.*?);/)[1];
									filename = 'spotpic/' + item.spotgoodsitem + '.' + MIMEType[mime];
									base64Data = arr[1];
									dataBuffer = new Buffer(base64Data, 'base64');
									fs.writeFile('public/' + filename, dataBuffer, function(err) {
										if (err) {
											console.log(1);
										} else {
											console.log(2);
										}
									});
									item.fileName=filename;
								} 
							});
							
							res.end('{"err":false,"errMsg":"","spotgoods":' + JSON.stringify(goodresult[0]) +
							',"pics":' + JSON.stringify(result) + '}');
						});    		
					} else {
						res.end('{"err":true,"errMsg":"操作异常。"}');
					}
				});
			}
		});
	});

	//分享
	router.get('/Share/:KeyFields/', function(req, res) {
		var filename, imgData, arr, mime, base64Data, dataBuffer,spotgoods,user;
		if (req.query.userName!='') {
			wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
				user = UserInfo.user;
				console.log('user='+user);
				if (result) {
					spotgoodsModel.getspotgoodsDetailByKeyFields(req.params.KeyFields, user, function(err, goodresult) { 
						if (!err) {
							spotgoods=goodresult[0].spotgoods;
							console.log('spotgoods='+spotgoods);
							spotgoodsModel.getspotgoodsitem(spotgoods,  function(err, result) {
								result.forEach(item => {
									console.log('spotgoodsitem='+item.spotgoodsitem); // 打印每个数组元素（对象）
									imgData = item.picstr;
									if (imgData != null && imgData.length > 0) {
										arr = imgData.split(',');
										mime = arr[0].match(/:(.*?);/)[1];
										filename = 'spotpic/' + item.spotgoodsitem + '.' + MIMEType[mime];
										base64Data = arr[1];
										dataBuffer = new Buffer(base64Data, 'base64');
										fs.writeFile('public/' + filename, dataBuffer, function(err) {
											if (err) {
												console.log(1);
											} else {
												console.log(2);
											}
										});
										item.fileName=filename;
									} 
								});
								
								res.end('{"err":false,"errMsg":"","spotgoods":' + JSON.stringify(goodresult[0]) +
								',"pics":' + JSON.stringify(result) + '}');
							});    		
						} else {
							res.end('{"err":true,"errMsg":"操作异常。"}');
						}
					});					
				}
			});
		} else {
			spotgoodsModel.getspotgoodsDetailByKeyFields(req.params.KeyFields, 0, function(err, goodresult) { 
				if (!err) {
					spotgoods=goodresult[0].spotgoods;
					spotgoodsModel.getspotgoodsitem(spotgoods,  function(err, result) {
						result.forEach(item => {
							console.log('spotgoodsitem='+item.spotgoodsitem); // 打印每个数组元素（对象）
							imgData = item.picstr;
							if (imgData != null && imgData.length > 0) {
								arr = imgData.split(',');
								mime = arr[0].match(/:(.*?);/)[1];
								filename = 'spotpic/' + item.spotgoodsitem + '.' + MIMEType[mime];
								base64Data = arr[1];
								dataBuffer = new Buffer(base64Data, 'base64');
								fs.writeFile('public/' + filename, dataBuffer, function(err) {
									if (err) {
										console.log(1);
									} else {
										console.log(2);
									}
								});
								item.fileName=filename;
							} 
						});
						
						res.end('{"err":false,"errMsg":"","spotgoods":' + JSON.stringify(goodresult[0]) +
						',"pics":' + JSON.stringify(result) + '}');
					});    		
				} else {
					res.end('{"err":true,"errMsg":"操作异常。"}');
				}
			});			
		}
		

	});

	router.get('/DetailNulluser/:spotgoods/', function(req, res) {
		var filename, imgData, arr, mime, base64Data, dataBuffer;
		spotgoodsModel.getspotgoodsDetail(req.params.spotgoods, 0, function(err, goodresult) { 
			if (!err) {
				spotgoodsModel.getspotgoodsitem(req.params.spotgoods,  function(err, result) {
					result.forEach(item => {
						console.log('spotgoodsitem='+item.spotgoodsitem); // 打印每个数组元素（对象）
						imgData = item.picstr;
						if (imgData != null && imgData.length > 0) {
							arr = imgData.split(',');
							mime = arr[0].match(/:(.*?);/)[1];
							filename = 'spotpic/' + item.spotgoodsitem + '.' + MIMEType[mime];
							base64Data = arr[1];
							dataBuffer = new Buffer(base64Data, 'base64');
							fs.writeFile('public/' + filename, dataBuffer, function(err) {
								if (err) {
									console.log(1);
								} else {
									console.log(2);
								}
							});
							item.fileName=filename;
						} 
					});
					res.end('{"err":false,"errMsg":"","spotgoods":' + JSON.stringify(goodresult[0]) +
					',"pics":' + JSON.stringify(result) + '}');
				});    		
			} else {
				res.end('{"err":true,"errMsg":"操作异常。"}');
			}
		});
	});

	//详情chat
	router.get('/Chat/:spotgoodschat/', function(req, res) {
		var spotgoods;
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, userInfo) {
			console.log('result='+result);
			if (result) {
				spotgoodsModel.getspotgoodschat(req.params.spotgoodschat, function(err, goodresult) { 
					if (!err) {
						spotgoods=goodresult.spotgoods;
						//res.end('{"err":false,"errMsg":"","spotgoodschat":' + JSON.stringify(goodresult[0])+ '}');
						spotgoodsModel.getspotgoodsitem(req.params.spotgoods,  function(err, result) {
							res.end('{"err":false,"errMsg":"","spotgoodschat":' + JSON.stringify(goodresult[0]) +
							',"pics":' + JSON.stringify(result) + '}');
						});   
					} else {
						res.end('{"err":true,"errMsg":"操作异常。"}');
					}
				});
			}
		});
	});

	//详情
	router.get('/picList/:spotgoods/', function(req, res) {
		spotgoodsModel.getspotgoodsitemCount(req.params.spotgoods,function(err, resultCount) {
			if (!err) {
				spotgoodsModel.getspotgoodsitem(req.query.pageIndex, req.params.spotgoods,  function(err, result) {
				res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
				  ',"rows":' + JSON.stringify(result) + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"操作异常。"}');
			}
		});
	});

	//详情
	router.get('/picListitem/:spotgoodsitem/', function(req, res) {
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken,  function(result) {
			if (result.success) {
				spotgoodsModel.getspotgoodsitem(req.params.spotgoodsitem, function(err, result) {
					res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//新建
	router.post('/', function (req, res) {
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken,  function(result) {
			if (result.success) {
				spotgoodsModel.newspotgoods(req.body.theme, req.body.describe, req.body.depo, req.body.curr, req.body.resUser, function(err, result) {
					res.end('{"err":false,"errMsg":"","spotgoods":' + result.insertId + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//新建明细图片
	router.post('/item/', function (req, res) {
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken,  function(result) {
			if (result.success) {
				spotgoodsModel.newspotgoodsitem(req.body.spotgoods, req.body.picstr, function(err, result) {
					res.end('{"err":false,"errMsg":"","spotgoodsitem":' + result.insertId + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//修改
	router.put('/:spotgoods/', function (req, res) {
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken,  function(result) {
			if (result.success) {
				spotgoodsModel.editspotgoods(req.params.spotgoods, req.body.theme, req.body.describe, req.body.resUser, req.body.reqUser, req.body.stat, function(err, result) {
					if (result.affectedRows) {
						res.end('{"err":false,"errMsg":"","spotgoods":' + req.params.spotgoods + '}');
					}
					else {
						res.end('{"err":true,"errMsg":"操作异常。"}');
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//购买
	router.put('/buy/:spotgoods/', function(req, res) {
		var score, resObj, accesstoken, Type, resUser, resCompAlia, rescompName, resmobi, reqUser, reqCompAlia, reqcompName, reqmobi, depo, curr,reswxtoken,reqwxtoken,
			Openid, Id, currName, depo, stat, certStat, expiTime, Touser, balance, creatTime, showname, theme;
		wmbbuserModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
			if(result) {
				console.log(1);
					Id = req.params.spotgoods;
					spotgoodsModel.buyspotgoods(req.params.spotgoods, msg.user, function(err, result2) {
					if(result2.affectedRows) {
						res.end('{"err":false,"errMsg":"","spotgoods":' + req.params.spotgoods + '}');	
						spotgoodsModel.getspotgoodsDetail(req.params.spotgoods, function(err, result) {
							//console.log('result='+JSON.stringify(result[0]));
							resUser = result[0].resUser;
							resCompAlia = result[0].resCompAlia;
							rescompName = result[0].rescompName;
							reqUser = result[0].reqUser;
							reqCompAlia = result[0].reqCompAlia;
							reqcompName = result[0].reqcompName;
							creatTime = result[0].creatTime;							
							reswxtoken = result[0].reswxtoken;
							reqwxtoken = result[0].reqwxtoken;
							theme = result[0].theme;							
							SendtoWeChat(reqwxtoken,'F',Id, 30,resCompAlia, rescompName, reqCompAlia, reqcompName, creatTime, theme);
							
							SendtoWeChat(reswxtoken,'S',Id, 30,resCompAlia, rescompName, reqCompAlia, reqcompName, creatTime, theme);
								
							spotgoodsModel.getSysEmailLists(function(err, Emailresult){
								if (Emailresult.length>0) {
									for (var i=0;i<Emailresult.length;i++)
									{ 
										console.log('Email='+Emailresult[i].Email);	
										SendNodetoMail(Emailresult[i].Email,Id,theme);
									    //SendNodetoMail('TM-Tiger@outlook.com',Id,theme);
									}
								}
							});																					
						});														
					} else {
						res.end('{"err":true,"errMsg":"该推广不存在或被人购买。"}');
					}											
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

};