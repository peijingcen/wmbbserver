'use strict';

var fs = require('fs');
var path = require('path');
var crypto = require('crypto');
var request = require('request');
var userModel = require('../../../models/user.js');
var captModel = require('../../../models/capt.js');
var fgrpModel = require('../../../models/fgrp.js');
var perscoreModel = require('../../../models/perscore.js');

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

module.exports = function(router) {

	router.post('/', function(req, res) {
		if (req.body.capt) {
			captModel.checkCapt(req.body.capi, req.body.capt, function(result) {
				if (result) {
					captModel.deleteCapt(req.body.capi);
					userModel.existsUser(req.body.userAcco, function(err, users) {
						if (users.length) {
							res.end('{"err":true,"errMsg":"用户名已存在。"}');
						} else {
							userModel.newlUser(req.body.userAcco, req.body.password, req.body.indu,
								function(err, user) {
									res.end('{"err":false,"errMsg":"","user":' + user.insertId + '}');

									//fgrpModel.newFgrp(user.insertId, '好友');
									//fgrpModel.newFgrp(user.insertId, '陌生人');
								});
						}
					});
				} else {
					res.end('{"err":true,"errMsg":"验证码错误。"}');
				}
			});
		} else {
			//check token
			userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
				if (result) {
					userModel.existsUser(req.body.userAcco, function(err, users) {
						if (users.length) {
							res.end('{"err":true,"errMsg":"用户名已存在。"}');
						} else {
							userModel.newEmployee(req.body.userAcco, req.body.name, req.body
								.comp, req.body.posi, req.body.mobi,
								req.body.phon, req.body.fax, req.body.mail, req.body
								.addr,
								function(err, user) {
									res.end('{"err":false,"errMsg":"","user":' + user
										.insertId + '}');
									//fgrpModel.newFgrp(user.insertId, '好友');
									//fgrpModel.newFgrp(user.insertId, '陌生人');
									userModel.getUser(user.insertId, function(err,
										result) {
										var mailOptions = {
											from: '物贸帮帮平台 <wmbb@wumaobang.com>',
											to: req.body.userAcco,
											subject: '[物贸帮帮]注册',
											text: '您已被添加到 ”' + result[0]
												.compAlia +
												'“ 的员工列表里，初始密码为 111111 ”' +
												result[0].compAlia +
												'“已在物贸帮帮平台注册，请您登陆www.wumaobang.com。然后就可以登陆平台，进行业务联系。' +
												'如有问题，可联系平台客服， 客服手机(微信): 13505741577。',
											html: '您已被添加到 ”' + result[0]
												.compAlia + '“ 的员工列表里，”' +
												result[0].compAlia +
												'“已在物贸帮帮平台注册，请您登陆www.wumaobang.com。然后就可以登陆平台，进行业务联系。' +
												'<br>如有问题，可联系平台客服， 客服手机(微信): 13505741577。'
										};
										transporter.sendMail(mailOptions);
									});
								});
						}
					});
				} else {
					res.end('{"err":true,"errMsg":"登录失效。"}');
				}
			});
		}
	});

	router.put('/:user/', function(req, res) {
		var code;
		if (req.body.actm) {
			code = parseInt(Math.random() * 9000 + 1000);
			userModel.sendActiveMail(req.params.user, code, function(err, result) {
				if (err) {
					res.end('{"err":true,"errMsg":"用户账号异常。"}');
				} else {
					if (result.affectedRows) {
						//send mail
						var mailOptions = {
							from: '物贸帮帮平台 <wmbb@wumaobang.com>',
							to: req.params.user,
							subject: '[物贸帮帮]完成注册最后一步',
							text: '欢迎您使用物贸帮帮,请将以下验证码输入验证框来激活您的账号:' + code + '。' +
								'如有问题，可联系平台客服，手机(微信): 13505741577。',
							html: '<!DOCTYPE html><html><head><meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>' +
								'<title>EMAIL</title><meta name="KEYWords" content="物贸帮帮"><meta name="description" content="物贸帮帮">' +
								'<style type="text/css">body,h1,h2,hr,p{margin:0;padding:0;} body{overflow-x:hidden;overflow-y:auto;' +
								'font-family:"Helvetica Neue","Microsoft YaHei","微软雅黑";} .main{width:760px;height:600px;background-' +
								'color:#2FA1D7;margin:20px auto;} .top{position:relative;height:100px;} .top img{width:170;height:50px;' +
								'position:absolute;top:30px;left:50px;} .top h2{height:30px;position:absolute;top:45px;right:100px;' +
								'font-weight:bolder;} .mid{width:500px;height:230px;margin:0 auto;border-radius:20px;background:#000;' +
								'background:linear-gradient(to bottom,#AEEAFF 0%,#fff 35%);filter:progid:DXImageTransform.Microsoft.' +
								'gradient(startColorstr=\'#AEEAFF\', endColorstr=\'#ffffff\',GradientType=0);padding:110px;font-size:' +
								'16px;letter-spacing:3px;line-height:30px;} :root .mid{filter:none;} .mid p{text-indent:2em;} .mid ' +
								'span{color:red;} .mid strong{color:#5B98AB;width:150px;} .mid hr{margin:50px 0 20px 0;} .mid a{color:' +
								'#000000;}</style></head><body><div class="main"><div class="top"><img src="data:image/png;base64,' +
								'iVBORw0KGgoAAAANSUhEUgAAAKcAAAAoCAMAAACsLhrTAAACEFBMVEUAAAAAToj1/P/1/P/1/P8lTH02Xow+Z5RHcJxRe6VahK1jj' +
								'bX1/P9Icp1PeaP1/P8ATogmTn5AaZZGfapYgqtchq9gi7P1/P8zW4o3X448ZZJTfadplLv1/P8ATohFbppKdJ9Od6Jkj7dnkrq/0+' +
								'H1/P8ATohVfqhfibL1/P8ATohWgKpdiLD1/P8ATogkS3xCapdMdaH1/P////8ATogkS3wrbJwyWok5YY87Y5FDbJlTdJtmkbiktMn' +
								'1/P////8AToj1/P8ATohplLv1/P////8ATogoT4BmkLj1/P////8ATogQWY8gZJcmTX4oT4ApUYErU4MtVYQvVoYwWIcwb54yWokz' +
								'WIY0XIs2Xow3XIk3X444XYo5YY86X4w7Y5E8YY08ZZI+Z5RAaZZAeqZCapdDbJlFbppHapRHcJxIcp1KdJ9MbphMdaFOd6JQcJdQe' +
								'aRQha1Re6VTdp5TfadVfqhWgKpXd55YgqxZeZ9ahK1chq9diLBef6RfibJgkLVhiK9hi7NjjbVkiK5kj7dlg6Zmkbhok7pplLtwm7' +
								'xxjK16k7F7mrp8nLx+l7SAp8SHnbiKoLuKpsOLobyPssuQqsWTp7+WqsKXq8KZrcSets6fvdKguM+nvNGovdKqv9SvyNq0xtm9ydi' +
								'/zt6/0+HP3una4erf6fDk6e/p7vTv9Pjx9Pfy9Pfy9fj1/P////8MNhKgAAAAS3RSTlMAEBAgMEBAQEBAQEBAUFBQYGBgYGBgYGBw' +
								'cHBwcHCAgICAgICAgI+Pj4+fn5+fr6+vr6+vv7+/v7+/v7+/v7+/z8/f39/f7+/v7++iyDFDAAAEcUlEQVRYw92Z93vbRBjHD1lsg' +
								'dhmqYyiggJmCJfNURthMIehLZi9EVA2ZpdlNrgMMwwFzAhUwWBa37/I+95pS0kcpw8WvD/kte6bXD56112eEHL09Vu3bb/1ttvvvO' +
								'ue+x546OFHHn3s8SeefOqZZ59/4aWXX3nt9TfefPvd9z64YSOZsx148y1bt93/1SqcH3186pw5L0DOHXtfXY3z2jlzbkbO7Q+uGs9' +
								'PCsEp6/OtQnM+F3L+8WKc8/M9xeLc+2Vev7//2V+/ff1ToeJ5N3Du2pni/PZnvufXdwpXn7s+zPTRLz8WtY/+K/3+v+fUNHV5UdFC' +
								'i62qmlYqwYoaaEpiv4w4O2dJK1NKEZBOJpNyQtNNNAvWJ0L1TY/A4YmCYodaUwnFclYUnPfumIWzKXaAGJmTSRolxhb/LANqx749I' +
								'9JJrgnO33fPwKnKDWrlcmJDM/htTSrMImWzhutmDmezgqtEvmpWpJE4ezyDF6dmFBknxkmxziitgAPOGiEhigX4iO6AtyMUJSM2U5' +
								'yz1KcaZq4CFOANDGGKU0arhGqMk+bm3SQr5N1cD2ezgjtgI1kyrDTO6UAjicSJTJZENctmK/tKBXwl1ioZ0Un10Uz9bhglbFqzJBO' +
								'Lm1txzkQfUbJMq9B0fabjud68izHn50vB3+JIVsmp0cB0nFGGQgyIjz9kTUoxUk3Tj6dfiWpQn6HoRKLg/HT391+shxO9KL+QU2Bl' +
								'rJwoQYOQ+EyrJUQ9Gdsa2XzHd39yzvc9PQMn7mPLAUqRVY04l5mCYUtTaoqZbkFf6/HzKC0G59HVf3NhP6yd0wxKDvF0vxSn4BS9Y' +
								'vr94gTBLpFkJhKiQq7hs3JqYWugA2gnyUmDA1QJyckKL6GtLPqY+3aulVMPz03Nnz40h5OGkzHFmQgZTXEmREeI10nOb9baR1oUBg' +
								'iljaPJWgtnUDiUJMZSjihf4qyLb0TOKy898aCTLrv85IOPufCK0w454vSLzjjy0FPOPve4w44/75wTDj/zqo3H5nBW5PYUe1fwZDl' +
								'r+4uz2th0idvrbVhosMbCpjprnL9QZ2xLdQtjjWqVMYZf6tU6S98qbarrcnvsdFV8rIWceL2EE1OcRY64/WnRJTWDYk3Byaa0TB8F' +
								'ebflwS5Pef9eZ4QtK5f9xlXzUGw5yfM5bUon+4NT3oPEDcyh0bSuxa4QSvRA81D8Sa5E2zZzROBsuewmt8XabdZ2XSBqu21YQGuFP' +
								'ocTAwQHIkxDQ8Hxoxpw2wymdXCOWJB9pRJcKOxUjcNPyfjn/NmSEoHT5a0+99h4yDzOAZbDgyumwJh1hffyOP9dE5zuiHtdQBxzPk' +
								'BYj/V4zwVW1uddt8OXCsHZ4gO+NF4cMcYX+ajLh7wPfGhDNhS+XwhOxvkIuHqQ8T5wjTvAtchdiKMHwXXdbkHyDpyDDuctKIAe+E6' +
								'Hu8DneUvANxqjHxaDc+C12t4ACtVrM2/IuuCGHho8oi22i8E5jdXnzHnUlJwb5v0Pj4WpMKsHzJfyHz6QWvWtWCblAAAAAElFTkSu' +
								'QmCC" /><h2>账号管理中心</h2></div><div class="mid"><div>尊敬的用户: </div><p>欢迎您使用物贸帮帮,请将以下' +
								'<span>验证码</span>输入验</p><div>证框来<span>激活</span>您的账号:<strong>' +
								code + '</strong></div><hr/>' +
								'<div>这是一封自动生成的e-mail请勿回复。</div><div>如有问题，可联系平台客服，' +
								'客服手机(微信): 13505741577。</div></div></div></body></html>'
						};
						transporter.sendMail(mailOptions, function(error, info) {
							if (error) {
								res.end('{"err":true,"errMsg":"发送激活邮件异常。"}');
							} else {
								res.end('{"err":false,"errMsg":"激活邮件已发送"}');
							}
						});
					} else {
						res.end('{"err":true,"errMsg":"该账号不存在或已激活。"}');
					}
				}
			});
		} else if (req.body.acti) {
			userModel.active(req.params.user, req.body.actiCode, function(err, result) {
				if (result.affectedRows) {
					res.end('{"err":false,"errMsg":""}');
				} else {
					res.end('{"err":true,"errMsg":"用户账号或激活码错误，或者账号已禁用。"}');
				}
			});
		} else if (req.body.forPass) {
			code = parseInt(Math.random() * 9000 + 1000);
			userModel.forgetPassword(req.params.user, code, function(err, result) {
				if (result.affectedRows) {
					if (req.params.user.indexOf('@') >= 0) {
						//send mail
						var mailOptions = {
							from: '物贸帮帮平台 <wmbb@wumaobang.com>',
							to: req.params.user,
							subject: '[物贸帮帮]重置密码',
							text: '您正在请求重置密码，请将以下验证码输入验证框来重置您的密码:' + code + '。' +
								'如有问题，可联系平台客服， 客服QQ1:2970416623、客服QQ2:3194308662、客服QQ3:2594957848。手机(微信): 13505741577。',
							html: '<!DOCTYPE html><html><head><meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>' +
								'<title>EMAIL</title><meta name="KEYWords" content="物贸帮帮"><meta name="description" content="物贸帮帮">' +
								'<style type="text/css">body,h1,h2,hr,p{margin:0;padding:0;} body{overflow-x:hidden;overflow-y:auto;' +
								'font-family:"Helvetica Neue","Microsoft YaHei","微软雅黑";} .main{width:760px;height:600px;background-' +
								'color:#2FA1D7;margin:20px auto;} .top{position:relative;height:100px;} .top img{width:170;height:50px;' +
								'position:absolute;top:30px;left:50px;} .top h2{height:30px;position:absolute;top:45px;right:100px;' +
								'font-weight:bolder;} .mid{width:500px;height:230px;margin:0 auto;border-radius:20px;background:#000;' +
								'background:linear-gradient(to bottom,#AEEAFF 0%,#fff 35%);filter:progid:DXImageTransform.Microsoft.' +
								'gradient(startColorstr=\'#AEEAFF\', endColorstr=\'#ffffff\',GradientType=0);padding:110px;font-size:' +
								'16px;letter-spacing:3px;line-height:30px;} :root .mid{filter:none;} .mid p{text-indent:2em;} .mid ' +
								'span{color:red;} .mid strong{color:#5B98AB;width:150px;} .mid hr{margin:50px 0 20px 0;} .mid a{color:' +
								'#000000;}</style></head><body><div class="main"><div class="top"><img src="data:image/png;base64,' +
								'iVBORw0KGgoAAAANSUhEUgAAAKcAAAAoCAMAAACsLhrTAAACEFBMVEUAAAAAToj1/P/1/P/1/P8lTH02Xow+Z5RHcJxRe6VahK1jj' +
								'bX1/P9Icp1PeaP1/P8ATogmTn5AaZZGfapYgqtchq9gi7P1/P8zW4o3X448ZZJTfadplLv1/P8ATohFbppKdJ9Od6Jkj7dnkrq/0+' +
								'H1/P8ATohVfqhfibL1/P8ATohWgKpdiLD1/P8ATogkS3xCapdMdaH1/P////8ATogkS3wrbJwyWok5YY87Y5FDbJlTdJtmkbiktMn' +
								'1/P////8AToj1/P8ATohplLv1/P////8ATogoT4BmkLj1/P////8ATogQWY8gZJcmTX4oT4ApUYErU4MtVYQvVoYwWIcwb54yWokz' +
								'WIY0XIs2Xow3XIk3X444XYo5YY86X4w7Y5E8YY08ZZI+Z5RAaZZAeqZCapdDbJlFbppHapRHcJxIcp1KdJ9MbphMdaFOd6JQcJdQe' +
								'aRQha1Re6VTdp5TfadVfqhWgKpXd55YgqxZeZ9ahK1chq9diLBef6RfibJgkLVhiK9hi7NjjbVkiK5kj7dlg6Zmkbhok7pplLtwm7' +
								'xxjK16k7F7mrp8nLx+l7SAp8SHnbiKoLuKpsOLobyPssuQqsWTp7+WqsKXq8KZrcSets6fvdKguM+nvNGovdKqv9SvyNq0xtm9ydi' +
								'/zt6/0+HP3una4erf6fDk6e/p7vTv9Pjx9Pfy9Pfy9fj1/P////8MNhKgAAAAS3RSTlMAEBAgMEBAQEBAQEBAUFBQYGBgYGBgYGBw' +
								'cHBwcHCAgICAgICAgI+Pj4+fn5+fr6+vr6+vv7+/v7+/v7+/v7+/z8/f39/f7+/v7++iyDFDAAAEcUlEQVRYw92Z93vbRBjHD1lsg' +
								'dhmqYyiggJmCJfNURthMIehLZi9EVA2ZpdlNrgMMwwFzAhUwWBa37/I+95pS0kcpw8WvD/kte6bXD56112eEHL09Vu3bb/1ttvvvO' +
								'ue+x546OFHHn3s8SeefOqZZ59/4aWXX3nt9TfefPvd9z64YSOZsx148y1bt93/1SqcH3186pw5L0DOHXtfXY3z2jlzbkbO7Q+uGs9' +
								'PCsEp6/OtQnM+F3L+8WKc8/M9xeLc+2Vev7//2V+/ff1ToeJ5N3Du2pni/PZnvufXdwpXn7s+zPTRLz8WtY/+K/3+v+fUNHV5UdFC' +
								'i62qmlYqwYoaaEpiv4w4O2dJK1NKEZBOJpNyQtNNNAvWJ0L1TY/A4YmCYodaUwnFclYUnPfumIWzKXaAGJmTSRolxhb/LANqx749I' +
								'9JJrgnO33fPwKnKDWrlcmJDM/htTSrMImWzhutmDmezgqtEvmpWpJE4ezyDF6dmFBknxkmxziitgAPOGiEhigX4iO6AtyMUJSM2U5' +
								'yz1KcaZq4CFOANDGGKU0arhGqMk+bm3SQr5N1cD2ezgjtgI1kyrDTO6UAjicSJTJZENctmK/tKBXwl1ioZ0Un10Uz9bhglbFqzJBO' +
								'Lm1txzkQfUbJMq9B0fabjud68izHn50vB3+JIVsmp0cB0nFGGQgyIjz9kTUoxUk3Tj6dfiWpQn6HoRKLg/HT391+shxO9KL+QU2Bl' +
								'rJwoQYOQ+EyrJUQ9Gdsa2XzHd39yzvc9PQMn7mPLAUqRVY04l5mCYUtTaoqZbkFf6/HzKC0G59HVf3NhP6yd0wxKDvF0vxSn4BS9Y' +
								'vr94gTBLpFkJhKiQq7hs3JqYWugA2gnyUmDA1QJyckKL6GtLPqY+3aulVMPz03Nnz40h5OGkzHFmQgZTXEmREeI10nOb9baR1oUBg' +
								'iljaPJWgtnUDiUJMZSjihf4qyLb0TOKy898aCTLrv85IOPufCK0w454vSLzjjy0FPOPve4w44/75wTDj/zqo3H5nBW5PYUe1fwZDl' +
								'r+4uz2th0idvrbVhosMbCpjprnL9QZ2xLdQtjjWqVMYZf6tU6S98qbarrcnvsdFV8rIWceL2EE1OcRY64/WnRJTWDYk3Byaa0TB8F' +
								'ebflwS5Pef9eZ4QtK5f9xlXzUGw5yfM5bUon+4NT3oPEDcyh0bSuxa4QSvRA81D8Sa5E2zZzROBsuewmt8XabdZ2XSBqu21YQGuFP' +
								'ocTAwQHIkxDQ8Hxoxpw2wymdXCOWJB9pRJcKOxUjcNPyfjn/NmSEoHT5a0+99h4yDzOAZbDgyumwJh1hffyOP9dE5zuiHtdQBxzPk' +
								'BYj/V4zwVW1uddt8OXCsHZ4gO+NF4cMcYX+ajLh7wPfGhDNhS+XwhOxvkIuHqQ8T5wjTvAtchdiKMHwXXdbkHyDpyDDuctKIAe+E6' +
								'Hu8DneUvANxqjHxaDc+C12t4ACtVrM2/IuuCGHho8oi22i8E5jdXnzHnUlJwb5v0Pj4WpMKsHzJfyHz6QWvWtWCblAAAAAElFTkSu' +
								'QmCC" /><h2>账号管理中心</h2></div><div class="mid"><div>尊敬的用户: </div><p>欢迎您使用物贸帮帮,请将以下' +
								'<span>验证码</span>输入验</p><div>证框来<span>重置</span>您的密码:<strong>' +
								code + '</strong></div><hr/>' +
								'<div>这是一封自动生成的e-mail请勿回复。</div><div>如有问题，可联系平台客服， ' +
								'客服QQ1:2970416623、客服QQ2:3194308662、客服QQ3:2594957848。手机(微信): 13505741577。</div></div></div></body></html>'
						};
						transporter.sendMail(mailOptions, function(error, info) {
							if (error) {
								res.end('{"err":true,"errMsg":"发送重置邮件异常。"}');
							} else {
								res.end('{"err":false,"errMsg":"重置邮件已发送"}');
							}
						});
					} else {
						request('http://www.tosms.cn/Api/sendsms.ashx?username=4plbaidu&Password=63V93W&Phones=' +
							req.params.user + '&Content=[物贸帮帮]您正在请求密码重置服务，验证码为：' + code +
							'，请勿泄漏。');
						res.end('{"err":false,"errMsg":"激活码已发送"}');
					}
				} else {
					res.end('{"err":true,"errMsg":"用户账号错误。"}');
				}
			});
		} else if (req.body.resPass) {
			userModel.resetPassword(req.params.user, req.body.newPass, req.body.vkey, function(err,
			result) {
				if (result.affectedRows) {
					res.end('{"err":false,"errMsg":""}');
				} else {
					res.end('{"err":true,"errMsg":"账号错误或验证码失效。"}');
				}
			});
		} else if (req.body.login) {
			code = crypto.createHash('md5').update(new Number(Math.random() * 10000).toFixed(0) +
				' ' + req.params.user).digest('hex');
			userModel.login(req.params.user, code, req.body.password, function(err, result) {
				if (result.affectedRows) {
					userModel.getUserId(req.params.user, function(err, result) {
						res.end('{"err":false,"errMsg":"","token":"' + code + '","user":' +
							result[0].user + '}');
					});
				} else {
					res.end('{"err":true,"errMsg":"账号或密码错误。"}');
				}
			});
		} else if (req.body.rlogin) {
			code = crypto.createHash('md5').update(new Number(Math.random() * 10000).toFixed(0) +
				' ' + req.params.user).digest('hex');
			userModel.rLogin(req.params.user, code, req.body.rkey, function(err, result) {
				if (result.affectedRows) {
					userModel.getUserId(req.params.user, function(err, result) {
						res.end('{"err":false,"errMsg":"","token":"' + code + '","user":' +
							result[0].user + '}');
					});
				} else {
					res.end('{"err":true,"errMsg":"远程登录失败。"}');
				}
			});
		} else if (req.body.chgPass) {
			userModel.checkToken(req.params.user, req.body.token, req.body.wxtoken, function(result) {
				if (result) {
					userModel.changePassword(req.params.user, req.body.oldPass, req.body.newPass,
						function(err, result) {
							if (result.affectedRows) {
								res.end('{"err":false,"errMsg":""}');
							} else {
								res.end('{"err":true,"errMsg":"原密码错误。"}');
							}
						});
				} else {
					res.end('{"err":true,"errMsg":"登录失效。"}');
				}
			});
		} else if (req.body.logout) {
			userModel.checkToken(req.params.user, req.body.token, req.body.wxtoken, function(result) {
				if (result) {
					userModel.logout(req.params.user, function(err, result) {
						if (result.affectedRows) {
							res.end('{"err":false,"errMsg":""}');
						} else {
							res.end('{"err":true,"errMsg":"登出失败。"}');
						}
					});
				} else {
					res.end('{"err":true,"errMsg":"登录失效。"}');
				}
			});
		} else if (req.body.leav) {
			userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
				if (result) {
					userModel.leave(req.params.user, function(err, result) {
						if (result.affectedRows) {
							res.end('{"err":false,"errMsg":"","user":' + req.params.user +
								'}');
						} else {
							res.end('{"err":true,"errMsg":"操作异常。"}');
						}
					});
				} else {
					res.end('{"err":true,"errMsg":"登录失效。"}');
				}
			});
		} else if (req.body.priv) {
			userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result,
			msg) {
				if (result) {
					userModel.setUserPriv(req.params.user, msg.comp, req.body.name, req.body.posi,
						req.body.phon, req.body.fax,
						req.body.mail, req.body.adva, req.body.cont, req.body.prov, req.body
						.paym, req.body.cash, req.body.freiMngr,
						function(err, result) {
							if (result.affectedRows) {
								res.end('{"err":false,"errMsg":"","user":' + req.params.user +
									'}');
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
				} else {
					res.end('{"err":true,"errMsg":"登录失效。"}');
				}
			});
		} else if (req.body.editMsg) {
			userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result,
			msg) {
				if (result) {
					userModel.editUserMsg(msg.user, req.body.nenq, req.body.nenf, req.body.nenc, req
						.body.nrpl, req.body.nrpf,
						req.body.nrpc, req.body.ncon, req.body.ncof, req.body.ncoc, req.body
						.nrsp, req.body.nrsf, req.body.nrsc,
						req.body.nawa,
						function(err, result) {
							if (result.affectedRows) {
								res.end('{"err":false,"errMsg":"","user":' + req.params.user +
									'}');
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
				} else {
					res.end('{"err":true,"errMsg":"登录失效。"}');
				}
			});
		} else if (req.body.bindwx) {
			userModel.unbindwx(req.body.wxtoken, function(err, result) {
				userModel.bindwx(req.params.user, req.body.wxtoken, req.body.password, function(err,
					result) {
					if (result.affectedRows) {
						//userModel.newwxtoken(req.params.user, req.body.wxtoken);
						res.end('{"err":false,"errMsg":""}');
					} else {
						res.end('{"err":true,"errMsg":"绑定失败，账号或密码错误或账号不可用。"}');
					}
				});
			});
		} else if (req.body.unbindwx) {
			userModel.unbindwx(req.params.user, function(err, result) {
				if (result.affectedRows) {
					res.end('{"err":false,"errMsg":""}');
				} else {
					res.end('{"err":true,"errMsg":"解绑失败。"}');
				}
			});
		} else {
			userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result,
			msg) {
				if (result) {
					var flag = '';
					if (req.body.mobiBind == '1') {
						flag = 1;
						if (req.body.mobi) {
							userModel.checkBind(msg.user, req.body.mobi, function(err, result) {
								if (result.length > 0) {
									res.end('{"err":true,"errMsg":"该手机号已绑定过，不可再绑定。"}');
								} else {
									userModel.editUser(msg.user, req.body.name, req.body
										.compName, req.body.compAlia, req.body.indu,
										req.body.addr, req.body.posi, req.body.phon, req
										.body.fax, req.body.mobi, flag, req.body.qq,
										req.body.mail, req.body.port,
										function(err, result) {
											if (result.affectedRows) {
												res.end('{"err":false,"errMsg":"","user":' +
													req.params.user + '}');
											} else {
												res.end(
												'{"err":true,"errMsg":"操作异常。"}');
											}
										});
								}
							});
						} else {
							res.end('{"err":true,"errMsg":"手机绑定时必填手机号。"}');
						}
					} else {
						flag = 0;
						userModel.editUser(msg.user, req.body.name, req.body.compName, req.body
							.compAlia, req.body.indu,
							req.body.addr, req.body.posi, req.body.phon, req.body.fax, req.body
							.mobi, flag, req.body.qq,
							req.body.mail, req.body.port,
							function(err, result) {
								if (result.affectedRows) {
									res.end('{"err":false,"errMsg":"","user":' + req.params
										.user + '}');
								} else {
									res.end('{"err":true,"errMsg":"操作异常。"}');
								}
							});
					}
				} else {
					res.end('{"err":true,"errMsg":"token失效。"}');
				}
			});
		}
	});

	router.get('/', function(req, res) {
		var c, p;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) {
				if (req.query.rowCount) {
					c = parseInt(req.query.rowCount);
				} else {
					c = 0;
				}
				if (req.query.pageIndex) {
					p = parseInt(req.query.pageIndex);
				} else {
					p = 1;
				}
				userModel.getUserCount(req.query.user, req.query.comp, req.query.userAcco, req.query
					.freiMngr,
					function(err, resCnt) {
						userModel.getUsers(c, p, req.query.user, req.query.comp, req.query
							.userAcco, req.query.freiMngr,
							function(err, result) {
								res.end('{"err":false,"errMsg":"","totalRows":' + resCnt[0]
									.totalRows + ',"rowCount":' + result.length +
									',"staffNum":' + resCnt[0].staffNum + ',"rows":' +
									JSON.stringify(result) + '}');
							});
					});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/:user/', function(req, res) {
		if (req.query.a) {
			userModel.active(req.params.user, req.query.c, function(err, result) {
				if (result.affectedRows) {
					var key = crypto.createHash('md5').update(new Number(Math.random() * 10000)
							.toFixed(0) +
							' ' + req.params.user).digest('hex').slice(0, 6),
						password = crypto.createHash('md5').update(key).digest('hex').toUpperCase();
					userModel.initPassword(req.params.user, password, function(err, result) {
						if (result.affectedRows) {
							res.end('您的密码为：' + key + ', 请<a href="/">登录</a>后及时修改密码。');
						} else {
							res.redirect('/');
						}
					});
				}
			});
		} else if (req.query.r) {
			res.redirect('/');
		} else if (req.query.priv) {
			userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
				if (result) {
					userModel.getUserPriv(req.params.user, function(err, result) {
						if (result.length) {
							res.end('{"err":false,"errMsg":"","priv":' + JSON.stringify(
								result[0]) + '}');
						} else {
							res.end('{"err":true,"errMsg":"用户不存在。"}');
						}
					});
				} else {
					res.end('{"err":true,"errMsg":"登录失效。"}');
				}
			});
		} else if (req.query.systPriv) {
			userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
				if (result) {
					userModel.getUserSystPriv(req.params.user, function(err, result) {
						if (result.length) {
							res.end('{"err":false,"errMsg":"","systPriv":' + JSON.stringify(
								result[0]) + '}');
						} else {
							res.end('{"err":true,"errMsg":"用户不存在。"}');
						}
					});
				} else {
					res.end('{"err":true,"errMsg":"登录失效。"}');
				}
			});
		} else if (req.query.chkbind) {
			userModel.getwxBind(req.params.user, function(err, result) {
				if (result.length) {
					res.end('{"err":false,"errMsg":"","user":' + JSON.stringify(result[0]) + '}');
				} else {
					res.end('{"err":true,"errMsg":"用户未绑定。"}');
				}
			});
		} else {
			userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
				if (result) {
					userModel.getUser(req.params.user, function(err, result) {
						if (result.length) {
							res.end('{"err":false,"errMsg":"","user":' + JSON.stringify(
								result[0]) + '}');
						} else {
							res.end('{"err":true,"errMsg":"用户不存在。"}');
						}
					});
				} else {
					res.end('{"err":true,"errMsg":"登录失效。"}');
				}
			});
		}
	});
};