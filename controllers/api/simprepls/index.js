'use strict';

var fs = require('fs');
var path = require('path');
var userModel = require('../../../models/user.js');
var replModel = require('../../../models/simprepl.js');
var perscoreModel = require('../../../models/perscore.js');
var accesstokenModel = require('../../../models/accesstoken.js');
var wmbbuserModel = require('../../../models/wmbbusers.js');
var interactModel = require('../../../models/interact.js');
var chatModel = require('../../../models/chat.js');
var weixin = require('../../../models/weixin.js');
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

var SendNodetoMail = function(email,simpenqu,depaPortName,destPortName,carrName) {	
	var mailOptions = {
		from: '帮帮信息中心 <wmbb@wumaobang.com>',
		to: email, 
		subject: '保函号[' +simpenqu + ']起运地['+depaPortName+']目的地['+destPortName+']船公司['+carrName+']已中标 ',
		text: '保函号' +simpenqu + '已成交',
		html: '<!DOCTYPE html><html><head><meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>' +
		'<title>EMAIL</title><meta name="KEYWords" content="界航"><meta name="description" content="界航">' +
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
		'<div>欢迎您使用界航</div><hr/>' +
		'<div><div>保函号[' +simpenqu + ']起运地['+depaPortName+']目的地['+destPortName+']船公司['+carrName+']已中标</div></div>' +      
		'</div></div></body></html>'	              
	};
	transporter.sendMail(mailOptions);
}


var SendtoWeChat = function(wxtoken, type, simpenqu, simprepl, stat, resCompAlia, rescompName, servName, depaPortName, destPortName, creatTime, replscount, platmobi, callback) {
	var	resObj;
	var params = {};

	if(stat == 0 && type == 'F') {
		params = {
			"touser": wxtoken,
			"template_id": "TAHIwSQL72OCBMrI-APlyIpFW4aMB-feN5OF-cMnD-Y",
			"url": "http://www.wumaobang.com/weixin/?page=SEnqu&keyID=" + simpenqu,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "您收到[回盘],该庄家接单"+replscount+"次",
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": servName+"-"+depaPortName+"-"+destPortName,
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 0 && type == 'S') {
		params = {
			"touser": wxtoken,
			"template_id": "TAHIwSQL72OCBMrI-APlyIpFW4aMB-feN5OF-cMnD-Y",
			"url": "http://www.wumaobang.com/weixin/?page=SReplNull&keyID=" + simprepl,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "您已[回盘],该庄家接单"+replscount+"次",
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": servName+"-"+depaPortName+"-"+destPortName,
					"color": "#173177"
				},
				"keyword4": {
					"value": "平台客服手机："+platmobi,
					"color": "#173177"
				}
			}
		};
	}


	if(stat == 30 && type == 'F') {
		params = {
			"touser": wxtoken,
			"template_id": "TAHIwSQL72OCBMrI-APlyIpFW4aMB-feN5OF-cMnD-Y",
			"url": "http://www.wumaobang.com/weixin/?page=SEnqu&keyID=" + simpenqu,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "您的询盘已[中标],请发送托书给平台客服",
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": servName+"-"+depaPortName+"-"+destPortName,
					"color": "#FF0000"
				}
			}
		};
	}

	if(stat == 30 && type == 'S') {
		params = {
			"touser": wxtoken,
			"template_id": "TAHIwSQL72OCBMrI-APlyIpFW4aMB-feN5OF-cMnD-Y",
			"url": "http://www.wumaobang.com/weixin/?page=SReplNull&keyID=" + simprepl,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": "订单(询盘号"+simpenqu+")("+servName+"-"+depaPortName+"-"+destPortName+")已经选中"+rescompName+"庄家作为供应商。请发送托书给平台客服。",
					"color": "#173177"
				},
				"keyword1": {
					"value": "您的回盘[已中标]",
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": servName+"-"+depaPortName+"-"+destPortName,
					"color": "#173177"
				}
			}
		};
	}

	console.log('params=' + JSON.stringify(params));
	weixin.SendtoWeChat(params,function(err, resp, body) {
		if(!err && body) {
			resObj = JSON.parse(body);
			console.log(resObj);
		}
	})
};

module.exports = function(router) {
	router.post('/', function(req, res) {
		var user, FirstMessage, score, balance, replTime, enquer, enquerwxtoken, repler, replerwxtoken, mngrwxtoken, adminwxtoken, cctowxtoken,
		enquerwshowname, replerwshowname, mngrwshowname, cctowshowname, adminwshowname,
		resCompAlia, rescompName, reqCompAlia, reqcompName, creatTime, servName, depaPortName, destPortName,platmobi,
		accesstoken, Openid, resObj, Id, depo, simpenqu, simprepl, cabDisp, enquccto, replccto, mngr, enquscount, replscount,
		groupid, groupname,emsg,rmsg;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(err, userInfo) {
			
			//console.log('userInfo='+JSON.stringify(userInfo));
			if(err) {
				user=userInfo.user;
				SendCreat(function (error, response, body){
					console.log('body='+body);
					groupid=JSON.parse(body).data.group_id;
					groupname='回复者'+user;
					if (response.statusCode==200) {
						replModel.newRepl(req.body.userName, req.body.simprepl, req.body.replMemo, groupid, groupname, function(err, result) {
							//console.log('result='+JSON.stringify(result));
							Id = result.insertId ? result.insertId : req.body.simprepl;
							res.end('{"err":false,"errMsg":"","simprepl":' + (result.insertId ? result.insertId : req.body.simprepl) + '}');
							perscoreModel.existperscore(user,'REL',function(err, perscoreresult) {
								if (perscoreresult[0].rcount<3) {
									perscoreModel.newperscore(user, 'REL', Id, '回盘');
								}
							});
							replModel.getSimpRepl(Id, user, function (err, replresult) {
								console.log(JSON.stringify(replresult));
								simprepl = req.body.simprepl;
								resCompAlia = replresult[0].replCompAlia;
								rescompName = replresult[0].replcompName;
								simpenqu = replresult[0].simpenqu;
								enquer = replresult[0].enquer;
								repler = replresult[0].repler;
								enquerwxtoken = replresult[0].enquerwxtoken;
								replerwxtoken = replresult[0].replerwxtoken;
								mngrwxtoken = replresult[0].mngrwxtoken;
								cctowxtoken = replresult[0].cctowxtoken;
								adminwxtoken  = replresult[0].adminwxtoken;
								
								enquerwshowname = replresult[0].enquerwshowname;
								replerwshowname = replresult[0].replerwshowname;
								mngrwshowname = replresult[0].mngrwshowname;
								cctowshowname = replresult[0].cctowshowname;
								adminwshowname = replresult[0].adminwshowname;
								
								servName = replresult[0].servName;
								depaPortName = replresult[0].depaPortName;
								destPortName = replresult[0].destPortName;
								replscount = replresult[0].replscount;
								enquscount = replresult[0].enquscount;
								platmobi = replresult[0].platmobi;
								FirstMessage = replresult[0].FirstMessage;
								replTime = moment(replresult[0].replTime).format('YYYY-MM-DD HH:mm');
								emsg='[回盘]您收到回盘,该庄家该类型接单'+replscount+'次。回复日期'+replTime+'。点击查看详情http://www.wumaobang.com/weixin/?page=SEnqu&keyID='+simpenqu;
								rmsg='[回盘]您已回盘,该庄家该类型接单'+replscount+'次。回复日期'+replTime+'。点击查看详情http://www.wumaobang.com/weixin/?page=SReplNull&keyID='+simprepl;
								//chatModel.newChat(0, 'RE', Id, FirstMessage);  //插入初始语句
								if (replresult[0].platuser>0) {
									chatModel.newgroupuser(groupid,replresult[0].platuser,2);
								}
								chatModel.newgroupuser(groupid,enquer,1);
								chatModel.newgroupuser(groupid,repler,1);
								
								SendtoWeChat(enquerwxtoken,'F', simpenqu,Id, 0, resCompAlia, rescompName, servName, depaPortName, destPortName, creatTime, replscount, platmobi);
								SendtoWeChat(mngrwxtoken,'F', simpenqu,Id, 0, resCompAlia, rescompName,servName, depaPortName, destPortName, creatTime, replscount, platmobi);
								SendtoWeChat(cctowxtoken,'F', simpenqu,Id, 0, resCompAlia, rescompName, servName, depaPortName, destPortName, creatTime, replscount, platmobi);
								SendtoWeChat(replerwxtoken,'S', simpenqu,Id, 0, resCompAlia, rescompName, servName, depaPortName, destPortName, creatTime, replscount, platmobi);
								
								if (enquerwshowname!='') {
									weixin.SendWeixinByOne(enquerwshowname,emsg);
								}
								if (replerwshowname!='') {
									weixin.SendWeixinByOne(replerwshowname,rmsg);
								}
								if (mngrwshowname!='') {
									weixin.SendWeixinByOne(mngrwshowname,emsg);
								}
								if (cctowshowname!='') {
									weixin.SendWeixinByOne(cctowshowname,emsg);
								}
							});
						});
					} else {
						res.end('{"err":true,"errMsg":"回盘失败"}');
					}
				});

			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.put('/:simprepl/', function(req, res) {
		var simpenqu, simprepl, EType, user, enquer, repler, enquerwxtoken, enquerwshowname, replerwxtoken,replerwshowname , servName, depaPortName, destPortName, creatTime,
		mngrwxtoken, mngrwshowname, adminwxtoken, cctowxtoken, cctowshowname, Id, reqCompAlia, reqcompName, resCompAlia, rescompName, depaPortName, destPortName, carrName, Operemail,emsg,rmsg;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if(result) {
				if(req.body.replStat == 30) {
					replModel.getEnquRepl(req.params.simprepl, function(err, result) {
						if(err || (!result.length)) {
							res.end('{"err":true,"errMsg":"对应询盘异常。"}');
						} else {
							if(result[0].simprepl) {
								res.end('{"err":true,"errMsg":"对应询盘已中标。"}');
							} else {
								//console.log('result=' + JSON.stringify(result));
								simpenqu = result[0].simpenqu;
								simprepl = req.params.simprepl;
								enquer = result[0].enquer;
								repler = result[0].repler;
								reqcompName = result[0].reqcompName;
								reqCompAlia = result[0].reqcompAlia;
								rescompName = result[0].rescompName;
								resCompAlia = result[0].rescompAlia;	
								enquerwxtoken = result[0].enquerwxtoken;
								replerwxtoken = result[0].replerwxtoken;
								mngrwxtoken = result[0].mngrwxtoken;
								adminwxtoken = result[0].adminwxtoken;
								cctowxtoken = result[0].cctowxtoken;
								enquerwshowname = result[0].enquerwshowname;
								replerwshowname = result[0].replerwshowname;
								mngrwshowname = result[0].mngrwshowname;
								cctowshowname = result[0].cctowshowname;
								
								depaPortName = result[0].depaPortName;
								destPortName = result[0].destPortName;	
								carrName = result[0].carrName;
								Operemail = result[0].Operemail;
								servName = result[0].servName;
								depaPortName = result[0].depaPortName;
								destPortName = result[0].destPortName;
								creatTime = moment(result[0].enquTime).format('YYYY-MM-DD');
								emsg='[询价中标]订单(询盘号{'+simpenqu+'})已经选中{'+replerwxtoken+'}庄家作为供应商。请发送托书给平台客服。点击查看详情http://www.wumaobang.com/weixin/?page=SEnqu&keyID='+simpenqu;
								rmsg='[询价中标]订单(询盘号{'+simpenqu+'})已经选中{'+replerwxtoken+'}庄家作为供应商。请发送托书给平台客服。点击查看详情http://www.wumaobang.com/weixin/?page=SReplNull&keyID='+simprepl;
								
								replModel.award(req.params.simprepl, simpenqu, function(err, result) {
									if(err || (!result.affectedRows)) {
										res.end('{"err":true,"errMsg":"中标操作失败。"}');
									} else {
										replModel.editState(req.params.simprepl, 30, function(err, resstr) {
											if(!err) {
												res.end('{"err":false,"errMsg":"","simprepl":' + req.params.simprepl + '}');
												
							        			SendtoWeChat(enquerwxtoken,'F', simpenqu,simprepl, 30, resCompAlia, rescompName,servName, depaPortName, destPortName, creatTime,0);
							        			SendtoWeChat(cctowxtoken,'F', simpenqu,simprepl, 30, resCompAlia, rescompName,servName, depaPortName, destPortName, creatTime,0);
							        			SendtoWeChat(mngrwxtoken,'F', simpenqu,simprepl, 30, resCompAlia, rescompName,servName, depaPortName, destPortName, creatTime,0);
												SendtoWeChat(replerwxtoken,'S', simpenqu,simprepl, 30, resCompAlia, rescompName,servName, depaPortName, destPortName, creatTime,0);												

												if (enquerwshowname!='') {
													weixin.SendWeixinByOne(enquerwshowname,emsg);
												}
												if (replerwshowname!='') {
													weixin.SendWeixinByOne(replerwshowname,rmsg);
												}
												if (mngrwshowname!='') {
													weixin.SendWeixinByOne(mngrwshowname,emsg);
												}
												if (cctowshowname!='') {
													weixin.SendWeixinByOne(cctowshowname,emsg);
												}
												
												if (Operemail != ''){
												  	SendNodetoMail(Operemail,simpenqu,depaPortName,destPortName,carrName);
												}
												  
												  
//												replModel.getSysEmailLists(function(err, Emailresult){
//													if (Emailresult.length>0) {
//														for (var i=0;i<Emailresult.length;i++)
//														{ 
//															console.log('Email='+Emailresult[i].Email);	
//														    SendNodetoMail(Emailresult[i].Email,simpenqu,depaPortName,destPortName,carrName);
//														}
//													}
//												});
											} else {
												res.end('{"err":true,"errMsg":' + resstr + '}');
											}
										});
									}
								});
							}
						}
					});
				}
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result,userInfo) {
			if(result) {
				replModel.getSimpRepls(userInfo.user, req.query.simpenqu, req.query.serv, req.query.depaPort,
					req.query.destPort, req.query.enquer, req.query.repler, req.query.enquStat,
					function(err, result) {
						//console.log(JSON.stringify(result));
						res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
					});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/interact/', function(req, res) {		
		interactModel.getinteracts(req.query.Type, function(err, result) {
				console.log('result='+JSON.stringify(result));
				res.end('{"err":false,"errMsg":"","interact":' + JSON.stringify(result[0]) + '}');
		});
	});

	router.get('/:simprepl/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, userInfo) {
			if(result) {
				replModel.getSimpRepl(req.params.simprepl, userInfo.user, function(err, result) {
						res.end('{"err":false,"errMsg":"","simprepl":' + JSON.stringify(result[0]) + '}');
					});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});
};