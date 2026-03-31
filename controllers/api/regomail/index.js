'use strict';

var fs = require('fs');
var path = require('path');
var nodemailer = require('nodemailer');
var request = require('request');
var moment = require('moment');


var transporter = nodemailer.createTransport({
	host: 'smtp.mxhichina.com',
	port: 465,
	secure: true,
	auth: {
		user: 'wmbb@wumaobang.com',
		pass: '73-Vk9ff'
	}
});

module.exports = function (router) {
	
	var MIMEType = {
		"application/x-zip-compressed": "zip",
		"application/javascript": "js",
		"application/vnd.openxmlformats-officedocument.wordprocessingml.document":"docx",
		"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":"xlsx",
		"application/pdf":"pdf",
		"text/css": "css",
		"text/plain": "txt",
		"text/html": "html",
		"text/xml": "xml",
		"image/jpeg": "jpeg",
		"image/png": "png",
		"image/gif": "gif",
		"image/svg+xml": "svg"
	};

	function datestr(){
		var date=new Date();
		//年
		var year=date.getFullYear();
		//月
		var month=date.getMonth()+1;
		//日
		var day=date.getDate();
		//时
		var hh=date.getHours();
		//分
		var mm=date.getMinutes();
		//秒
		var ss=date.getSeconds();
		var rq=year.toString()+month.toString()+day.toString()+hh.toString()+mm.toString()+ss.toString();
		return rq;
	}
	
	//新建
	router.post('/', function (req, res) {
		var a='';
		try {
			if (req.body.Type=='Phone'){
				a='Phone Number：'+req.body.PhoneNumber+'<br>'; 
			}
			if (req.body.Type=='Email'){
				a='Email Address：'+req.body.EmailAddress+'<br>' 
			}
			var mailOptions = {
			from: '利格系统平台 <wmbb@wumaobang.com>',
			to: 'chenxiaodong@regoshipping.net',   //chenxiaodong@regoshipping.net  kevinyin@regoshipping.net
			subject: '留言通知',
			text: '',
			html: 'Company Name：'+req.body.CompanyName+'<br>' 
			+ 'Full Name：'+req.body.FullName +'<br>' 
			+ 'Location：'+req.body.Location +'<br>' 
			+ a
			+ 'Message：'+req.body.Message+'<br>' ,
			};
			transporter.sendMail(mailOptions);
			res.end('{"err":false,"errMsg":""}');
		} catch (error) {
			res.end('{"err":true,"errMsg":"Failed to send"}');
		} 
	});

};


