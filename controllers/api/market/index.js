 'use strict';

var userModel = require('../../../models/wmbbusers.js');
var marketModel = require('../../../models/market.js');
var perscoreModel = require('../../../models/perscore.js');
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

var SendCreat = function (callback) {
	const options = {
		method: 'POST',
		//url: 'http://im.codefire.cn/api/group/create',
		url: 'http://creatlink.wumaobang.com/api/group/create',
		headers: {
			token: '7543dcbd40e31922a8deeefe4b4dac2c',
			'content-type': 'multipart/form-data; boundary=---011000010111000001101001'
		},
		formData: {nickname: '物贸帮帮', bio: 'WMBB', leader: '', avatar: ''}
	};
	request(options, callback);	
};

var SendNodetoMail = function(email,market) {
	var mailOptions = {
		from: '帮帮物贸社群 <wmbb@wumaobang.com>',
		to: email, 
		subject: '[帮帮物贸]编号[' +market + ']已成交 ',
		text: '编号' +market + '已成交',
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
		'<div><div>编号[' +market + ']已成交</div></div>' + 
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
			"template_id": "nc3KD4ZDBgqO9OwrHhuhQP9C7tY0BJMn0myKKsPW22Q",
			"url": "http://www.wumaobang.com/weixin/?page=Mark&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"thing14": {
					"value": resCompAlia,
					"color": "#173177"
				},
				"thing3": {
					"value": "[帮帮集市]"+theme,
					"color": "#173177"
				},
				"time2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"phone_number11": {
					"value": "13505741577",
					"color": "#173177"
				}
			}
		};
	}
	if(stat == 10 && type == 'S') {
		params = {
			"touser": wxtoken,
			"template_id": "nc3KD4ZDBgqO9OwrHhuhQP9C7tY0BJMn0myKKsPW22Q",
			"url": "http://www.wumaobang.com/weixin/?page=Mark&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"thing14": {
					"value": resCompAlia,
					"color": "#173177"
				},
				"thing3": {
					"value": "[帮帮集市]"+theme,
					"color": "#173177"
				},
				"time2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"phone_number11": {
					"value": "13505741577",
					"color": "#173177"
				}
			}
		};
	}
	weixin.SendtoWeChat(params,function(err, resp, body) {
		if(!err && body) {
			resObj = JSON.parse(body);
			//console.log(resObj);
		}
	})
};

module.exports = function (router) {
	//列表
	router.get('/', function(req, res) {
		marketModel.getmarketCount(req.query.Noself, req.query.user, req.query.Type, req.query.Typestr, req.query.theme, function(err, resultCount) {
			console.log('err='+err);
			console.log('resultCount='+JSON.stringify(resultCount));
			if (!err) {
				marketModel.getmarkets(req.query.rowCount, req.query.pageIndex, req.query.Noself, req.query.user, req.query.Type, req.query.Typestr, req.query.theme, function(err, result) {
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
	router.get('/Detail/:market/', function(req, res) {
		var filename, imgData, arr, mime, base64Data, dataBuffer, user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, userInfo) {
			console.log('result='+result);
			user=userInfo.user;
			if (result) {
				marketModel.getmarketDetail(req.params.market, user, function(err, marketresult) { 
					if (!err) {
						marketModel.getmarketitem( req.query.pageIndex, req.params.market,  function(err, result) {
							result.forEach(item => {
								console.log('marketitem='+item.marketitem); // 打印每个数组元素（对象）
								imgData = item.picstr;
								if (imgData != null && imgData.length > 0) {
									arr = imgData.split(',');
									mime = arr[0].match(/:(.*?);/)[1];
									filename = 'marketpic/' + item.marketitem + '.' + MIMEType[mime];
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
							res.end('{"err":false,"errMsg":"","market":' + JSON.stringify(marketresult[0]) +
							',"pics":' + JSON.stringify(result) + '}');
						});  
						//res.end('{"err":false,"errMsg":"","market":' + JSON.stringify(marketresult[0]) +'}');
					} else {
						res.end('{"err":true,"errMsg":"操作异常。"}');
					}
				});
			}
		});
	});

	//分享
	router.get('/Share/:KeyFields/', function(req, res) {
		var filename, imgData, arr, mime, base64Data, dataBuffer, user, market,user;
		console.log('userName='+req.query.userName);
		if (req.query.userName!='') {
			userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
				user = UserInfo.user;
				if (result) {
					marketModel.getmarketDetailByKeyFields(req.params.KeyFields, user, function(err, marketresult) { 
						if (!err) {
							market=marketresult[0].market;
							marketModel.getmarketitem( req.query.pageIndex, market,  function(err, result) {
								result.forEach(item => {
									console.log('marketitem='+item.marketitem); // 打印每个数组元素（对象）
									imgData = item.picstr;
									if (imgData != null && imgData.length > 0) {
										arr = imgData.split(',');
										mime = arr[0].match(/:(.*?);/)[1];
										filename = 'marketpic/' + item.marketitem + '.' + MIMEType[mime];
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
								res.end('{"err":false,"errMsg":"","market":' + JSON.stringify(marketresult[0]) +
								',"pics":' + JSON.stringify(result) + '}');
							});  
							//res.end('{"err":false,"errMsg":"","market":' + JSON.stringify(marketresult[0]) +'}');
						} else {
							res.end('{"err":true,"errMsg":"操作异常。"}');
						}
					});					
				}
			});
		} else {
			marketModel.getmarketDetailByKeyFields(req.params.KeyFields, 0, function(err, marketresult) { 
				if (!err) {
					market=marketresult[0].market;
					marketModel.getmarketitem( req.query.pageIndex, market,  function(err, result) {
						result.forEach(item => {
							console.log('marketitem='+item.marketitem); // 打印每个数组元素（对象）
							imgData = item.picstr;
							if (imgData != null && imgData.length > 0) {
								arr = imgData.split(',');
								mime = arr[0].match(/:(.*?);/)[1];
								filename = 'marketpic/' + item.marketitem + '.' + MIMEType[mime];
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
						res.end('{"err":false,"errMsg":"","market":' + JSON.stringify(marketresult[0]) +
						',"pics":' + JSON.stringify(result) + '}');
					});  
					//res.end('{"err":false,"errMsg":"","market":' + JSON.stringify(marketresult[0]) +'}');
				} else {
					res.end('{"err":true,"errMsg":"操作异常。"}');
				}
			});				
		}
	});

	router.get('/DetailNulluser/:market/', function(req, res) {
		var filename, imgData, arr, mime, base64Data, dataBuffer;
		marketModel.getmarketDetail(req.params.market, 0, function(err, marketresult) { 
			if (!err) {
				marketModel.getmarketitem( req.query.pageIndex, req.params.market,  function(err, result) {
					result.forEach(item => {
						console.log('marketitem='+item.marketitem); // 打印每个数组元素（对象）
						imgData = item.picstr;
						if (imgData != null && imgData.length > 0) {
							arr = imgData.split(',');
							mime = arr[0].match(/:(.*?);/)[1];
							filename = 'marketpic/' + item.marketitem + '.' + MIMEType[mime];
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
					res.end('{"err":false,"errMsg":"","market":' + JSON.stringify(marketresult[0]) +
					',"pics":' + JSON.stringify(result) + '}');
				});
			} else {
				res.end('{"err":true,"errMsg":"操作异常。"}');
			}
		});
	});


	//详情chat
	router.get('/Chat/:marketchat/', function(req, res) {
		var market,user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, userInfo) {
			console.log('result='+result);
			user=userInfo.user;
			if (result) {
				marketModel.getmarketchat(req.params.marketchat, user, function(err, goodresult) { 
					if (!err) {
						market=goodresult.market;
						//res.end('{"err":false,"errMsg":"","marketchat":' + JSON.stringify(goodresult[0])+ '}');
						marketModel.getmarketitem(req.query.pageIndex, req.params.market,  function(err, result) {
							res.end('{"err":false,"errMsg":"","marketchat":' + JSON.stringify(goodresult[0]) +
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
	router.get('/picList/:market/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) {
				marketModel.getmarketitemCount(req.params.market,function(err, resultCount) {
					if (!err) {
						marketModel.getmarketitem(req.query.pageIndex, req.params.market,  function(err, result) {
						res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
						',"rows":' + JSON.stringify(result) + '}');
						});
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

	//详情
	router.get('/picListitem/:marketitem/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) {
				marketModel.getmarketitem(req.params.marketitem, function(err, result) {
					res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//详情
	router.get('/usercount/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) {
				marketModel.sendusers(req.query.portstr, req.query.industr, function(err, userresult) {
					res.end('{"err":false,"errMsg":"","usercount":'+userresult.length +'}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//新建
	router.post('/INS/', function (req, res) {
		var score, resObj, accesstoken, Type, resUser, resCompAlia, rescompName, resmobi, reqUser, reqCompAlia, reqcompName, reswxtoken,reqwxtoken,
			Openid, Id, currName, depo, stat, certStat, expiTime, creatTime, theme, groupid, groupname, market;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				marketModel.newmarket(req.body.theme, req.body.Type, req.body.resUser, req.body.describe, function(err, result) {
					if (!err) {
						Id = result.insertId;
						marketModel.getmarketDetail(Id, 0, function(err, marketresult){
							//console.log( 'marketresult='+JSON.stringify(marketresult[0]) );
							//market = marketresult[0].market;
							stat = marketresult[0].stat;
							creatTime = marketresult[0].creatTime;
							resUser = marketresult[0].resUser;
							resCompAlia = marketresult[0].resCompAlia;
							rescompName = marketresult[0].rescompName;
							theme = marketresult[0].theme;
							//portstr = marketresult[0].portstr;
							//industr = marketresult[0].industr;
							//msg='[平台通知]http://www.wumaobang.com/weixin/?page=Spot&keyID='+Id;
							
							perscoreModel.existperscore(resUser,'SENJS',function(err, perscoreresult) {
								if (perscoreresult[0].rcount<10) {
									perscoreModel.newperscore(resUser,'SENJS',Id,'集市发帖');
								}
							});
							
							SendCreat(function (error, response, body){
								groupid=JSON.parse(body).data.group_id;
								groupname='帮帮集市'+Id;
								console.log('statusCode='+response.statusCode);
								if (response.statusCode==200) {
									marketModel.updatemarketgroup(Id,groupid,groupname);
								}
							});
							
							SendtoWeChat(reswxtoken,'S',Id, 10,resCompAlia, rescompName, reqCompAlia, reqcompName, creatTime, theme);							
							marketModel.getfollowusers(resUser, function(err, userresult) {
								console.log('userresult='+JSON.stringify(userresult));
								if (userresult.length>0) {
									userresult.forEach(function (u) {  
										console.log('u='+u.wxtoken);
										// if (u.wxtoken=='otCoBt7ub6bpr0W_ff9icvhMJ3oU'||u.wxtoken=='otCoBt2aY9A_Bq_ZNQTF-DsVxe_M') {
										// 	SendtoWeChat(u.wxtoken,'F',Id, 10,resCompAlia, rescompName, reqCompAlia, reqcompName, creatTime, '');
										// }
										SendtoWeChat(u.wxtoken,'F',Id, 10,resCompAlia, rescompName, reqCompAlia, reqcompName, creatTime, theme);
									});
								}
								SendtoWeChat('otCoBt2d70j7nu_ry3Zs7Q-Doroo','F',Id, 10,resCompAlia, rescompName, reqCompAlia, reqcompName, creatTime, theme);
							});
							res.end('{"err":false,"errMsg":"","market":' + req.params.market + '}');

						});	
						res.end('{"err":false,"errMsg":"","market":' + Id +'}'); 
					} else {
						res.end('{"err":true,"errMsg":"操作异常。"}');
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//新建明细图片
	router.post('/item/', function (req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				marketModel.newmarketitem(req.body.market, req.body.picstr, function(err, result) {
					res.end('{"err":false,"errMsg":"","marketitem":' + result.insertId + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//关注
	router.post('/follow/', function (req, res) {
		var user;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result,userInfo) {
			user = userInfo.user;
			if (result) {
				marketModel.existsmarketfollow(req.body.followuser, user, function(err, result) {
					if (result.length>0) {
						marketModel.delmarketfollow(req.body.followuser, user, function(err, result) {
							res.end('{"err":false,"errMsg":"","marketfollow":0}');
						});
					} else {
						marketModel.newmarketfollow(req.body.followuser, user, function(err, result) {
							res.end('{"err":false,"errMsg":"","marketfollow":' + result.insertId + '}');
						});
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//修改
	router.put('/:market/', function (req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				marketModel.editmarket(req.params.market, req.body.theme, req.body.resUser, req.body.portstr, req.body.industr, req.body.describe, function(err, result) {
					if (result.affectedRows) { 
						res.end('{"err":false,"errMsg":"","market":' + req.params.market + '}');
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

	//删除图片
	router.put('/del/:marketitem/', function (req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				marketModel.delmarketitem(req.params.marketitem, function(err, result) {
					if (result.affectedRows) {
						res.end('{"err":false,"errMsg":"","marketitem":' + req.params.marketitem + '}');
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

	router.put('/Publish/:market', function (req, res) {
		var score,resObj,accesstoken, Type,user,reqUser, resCompAlia,rescompName,reqCompAlia,reqcompName,str,msg,theme,reqwshowname,
		Openid,reqwxtoken,reswxtoken,Id,currName,depo,curr,currName,stat,certStat,expiTime,creatTime,servName, portstr, industr; 
		Id = req.params.market;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function (result) {
			if (result) {
				marketModel.getmarketDetail(Id, function(err, marketresult){
					stat = marketresult[0].stat;
					expiTime = marketresult[0].expiTime;
					creatTime = marketresult[0].creatTime;
					resCompAlia = marketresult[0].resCompAlia;
					rescompName = marketresult[0].rescompName;
					theme = marketresult[0].theme;
					portstr = marketresult[0].portstr;
					industr = marketresult[0].industr;
					//msg='[平台通知]http://www.wumaobang.com/weixin/?page=Spot&keyID='+Id;
						
					marketModel.chgstat(Id, 10, function(err, marketresult){																					
						if (marketresult.affectedRows) {
							// SendtoWeChat(reswxtoken,'S',Id, 10,resCompAlia, rescompName, reqCompAlia, reqcompName, creatTime, theme);							
							// marketModel.sendusers(portstr, industr, function(err, userresult) {
							// 	//console.log('userresult='+JSON.stringify(userresult));
							// 	if (userresult.length>0) {
							// 		userresult.forEach(function (u) {  
							// 			console.log('u='+u.wxtoken);
							// 			// if (u.wxtoken=='otCoBt7ub6bpr0W_ff9icvhMJ3oU'||u.wxtoken=='otCoBt2aY9A_Bq_ZNQTF-DsVxe_M') {
							// 			// 	SendtoWeChat(u.wxtoken,'F',Id, 10,resCompAlia, rescompName, reqCompAlia, reqcompName, creatTime, '');
							// 			// }
							// 			SendtoWeChat(u.wxtoken,'F',Id, 10,resCompAlia, rescompName, reqCompAlia, reqcompName, creatTime, theme);
										
							// 		});
							// 	}
							// 	SendtoWeChat('otCoBt2d70j7nu_ry3Zs7Q-Doroo','F',Id, 10,resCompAlia, rescompName, reqCompAlia, reqcompName, creatTime, theme);
							// });			        	
							res.end('{"err":false,"errMsg":"","market":' + req.params.market + '}');
						}
						else {
							res.end('{"err":true,"errMsg":"操作异常。"}');
						}
					});
				});				
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
	    });
	});

	router.put('/Cancel/:market', function (req, res) {
		var Id;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function (result) {
			if (result) {
				Id = req.params.market; 
				console.log('IsCancel='+req.body.IsCancel);
				if (req.body.IsCancel == 0) {
					marketModel.chgstat(Id, 40, function(err, marketresult){
						if (marketresult.affectedRows) {
							res.end('{"err":false,"errMsg":"","market":' + req.params.market + '}');
						}else {
							res.end('{"err":true,"errMsg":"操作异常。"}');
						}	
					});
				} else {
					console.log(1111111111);
					marketModel.chgstat(Id, 10, function(err, marketresult){
						if (marketresult.affectedRows) {
							res.end('{"err":false,"errMsg":"","market":' + req.params.market + '}');
						}else {
							res.end('{"err":true,"errMsg":"操作异常。"}');
						}	
					});					
				}

			}
		});
	});

	router.put('/SendWeChat/:market', function (req, res) {
	    var score,resObj,accesstoken, Type,user,reqUser, resCompAlia,rescompName,str,
	    Openid,reswxtoken,Id,currName,depo,curr,stat,certStat,expiTime,creatTime,servName,theme; 
	    Id = req.params.market;
	    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function (result) {
			if (result) {
				marketModel.getmarketDetail(Id, function(err, marketresult){
					stat = marketresult[0].stat;
					expiTime = marketresult[0].expiTime;
					creatTime = marketresult[0].creatTime;
					resCompAlia = marketresult[0].resCompAlia; 
					rescompName = marketresult[0].rescompName;
					reswxtoken = marketresult[0].reswxtoken;
					theme = marketresult[0].theme;
					if (curr==1) {
						currName='¥'
					} else {
						currName='$'
					}					
					if (req.body.evl) {
						user = marketresult[0].reqUser;            //己方信息
						Type = 'E';
						marketModel.chgIsEvStats(Id);        //可评价
					}
					//reqUser = marketresult[0].reqUser;
					stat = marketresult[0].stat;
					console.log('user='+user);
						
					//SendtoWeChat(reqwxtoken,Type,Id, stat,resCompAlia, rescompName, reqCompAlia, reqcompName, currName+depo, creatTime, theme);
					res.end('{"err":false,"errMsg":"","market":' + req.params.market + '}');	
				});				
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
	    });
	});

};