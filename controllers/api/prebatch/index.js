'use strict';

var userModel = require('../../../models/user.js');
var prebatchModel = require('../../../models/prebatch.js');

module.exports = function(router) {
	//列表
	router.get('/', function(req, res) {
		if (req.query.token) {
			userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
				if (result) {
					prebatchModel.getpreCount(req.query.comp, req.query.preTimeFrom, req.query
						.preTimeTo, req.query.IsEffe,
						function(err, resultCount) {
							if (!err) {
								prebatchModel.getpres(req.query.comp, req.query.preTimeFrom, req
									.query.preTimeTo, req.query.IsEffe, req.query.rowCount,
									req.query.pageIndex,
									function(err, result) {
										res.end('{"err":false,"errMsg":"","totalRows":' +
											resultCount[0].totalRows +
											',"rowCount":' + result.length +
											',"rows":' + JSON.stringify(result) + '}');
									});
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
				} else {
					res.end('{"err":true,"errMsg":"登录失效。"}');
				}
			});
		} else {
			prebatchModel.getpreCount(req.query.comp, req.query.preTimeFrom, req.query.preTimeTo, req.query.IsEffe,
				function(err, resultCount) {
					if (!err) {
						prebatchModel.getpres(req.query.comp, req.query.preTimeFrom, req.query
							.preTimeTo, req.query.IsEffe, req.query.rowCount, req.query.pageIndex,
							function(err, result) {
								res.end('{"err":false,"errMsg":"","totalRows":' +
									resultCount[0].totalRows +
									',"rowCount":' + result.length + ',"rows":' + JSON
									.stringify(result) + '}');
							});
					} else {
						res.end('{"err":true,"errMsg":"操作异常。"}');
					}
				});
		}
	});

	//详情
	router.get('/batch/:prebatch/', function(req, res) {
		var user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
			user = UserInfo.user;
			if (result) {
				prebatchModel.getpre(req.params.prebatch, user, function(err, result) {
					if (result.length) {
						res.end('{"err":false,"errMsg":"","prebatch":' + JSON.stringify(result[0]) + '}');
					} else {
						res.end('{"err":true,"errMsg":"优惠批号不存在。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//领取
	router.put('/:prebatch/', function(req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				prebatchModel.getqnum(req.params.prebatch, req.body.Quser, function(err, result1) {
					console.log(JSON.stringify(result1));
					if (result1[0].C == 0) {
						prebatchModel.getq(req.params.prebatch, req.body.Quser, function(
							err, result2) {
							if (result2.affectedRows) {
								res.end('{"err":false,"errMsg":"领取成功。"}');
							} else {
								res.end('{"err":true,"errMsg":"优惠券已领完。"}');
							}
						})
					} else {
						res.end('{"err":true,"errMsg":"已经领取！"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

};